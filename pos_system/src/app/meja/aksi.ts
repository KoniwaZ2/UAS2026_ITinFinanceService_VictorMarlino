"use server";

// Aksi pelanggan untuk /meja dan /bawa-pulang. Sesi selalu dicari dari kode QR dan tamu dari cookie.
import { refresh } from "next/cache";
import { pelangganSaatIni } from "@/src/lib/akunPelanggan";
import { sql } from "@/src/lib/db";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import { BATAS, MAKS_PAX } from "@/src/lib/konstanta";
import { batalkanQrisSesi, konfirmasiQrisSesi, mulaiQrisSesi } from "@/src/lib/pembayaran";
import { cariSesi, daftarkanTamu, type HasilCari, type SesiTerbuka, tamuSaatIni } from "@/src/lib/tamu";
import type { CaraBayar, Hasil, IsiPesanan, Jalur, KodeGalat, Menu, Panggilan, Tamu } from "@/src/lib/tipe";
import { jalurSah, periksaNamaTamu, periksaPesanan } from "@/src/lib/validasi";

const GALAT_SESI: Record<Exclude<HasilCari["status"], "terbuka">, KodeGalat> = {
  tidak_dikenal: "kode_tidak_dikenal",
  tidak_aktif: "meja_tidak_aktif",
  tertutup: "sesi_tertutup",
};

const PANGGILAN: readonly string[] = ["bantuan", "bill", "tambah"] satisfies Panggilan[];
const CARA_BAYAR: readonly string[] = ["tunai", "kartu"] satisfies CaraBayar[];

function kodeGalat(konteks: string, e: unknown): KodeGalat {
  const { code, message, constraint_name } = (e ?? {}) as { code?: string; message?: string; constraint_name?: string };
  if (message === "sesi_penuh" || message === "sesi_tertutup" || message === "take_away_satu_pesanan") return message;
  if (code === "23505" && constraint_name === "tamu_nama_unik_per_sesi") return "nama_dipakai";
  catatGalat(konteks, e);
  return "layanan_gagal";
}

const masihBuka = (jalur: Jalur) =>
  cariSesi(jalur).then(
    (cari) => cari.status === "terbuka",
    () => false,
  );

// Penolakan ikut menyegarkan halaman agar menu habis langsung terlihat. Setelah sesi tutup tidak disegarkan:
// render ulang akan 404 dan menimpa ucapan terima kasih; perubahan itu diambil oleh polling.
async function padaSesi(konteks: string, jalur: Jalur, jalankan: (sesi: SesiTerbuka) => Promise<Hasil>): Promise<Hasil> {
  if (!jalurSah(jalur)) return gagal("kode_tidak_dikenal");
  let hasil: Hasil;
  try {
    const cari = await cariSesi(jalur);
    hasil = cari.status === "terbuka" ? await jalankan(cari.sesi) : gagal(GALAT_SESI[cari.status]);
  } catch (e) {
    hasil = gagal(kodeGalat(konteks, e));
  }
  if ((hasil.ok || hasil.galat !== "layanan_gagal") && (await masihBuka(jalur))) refresh();
  return hasil;
}

const sebagaiTamu = (
  konteks: string,
  jalur: Jalur,
  jalankan: (sesi: SesiTerbuka, tamu: Pick<Tamu, "id" | "nama">) => Promise<Hasil>,
) =>
  padaSesi(konteks, jalur, async (sesi) => {
    const tamu = await tamuSaatIni(jalur.kode, sesi.id);
    return tamu ? jalankan(sesi, tamu) : gagal("belum_gabung");
  });

export async function gabung(jalur: Jalur, nama: string): Promise<Hasil> {
  const isian = periksaNamaTamu(nama);
  if ("galat" in isian) return gagal(isian.galat);

  return padaSesi("gabung", jalur, async (sesi) => {
    // HP yang sudah bergabung tidak memakai kursi kedua.
    if (!(await tamuSaatIni(jalur.kode, sesi.id))) await daftarkanTamu(jalur.kode, sesi.id, isian.data);
    return BERHASIL;
  });
}

// Nama diambil dari akun di server. Batas tamu: 20 karakter dan unik per sesi.
export async function gabungSebagaiAkun(jalur: Jalur): Promise<Hasil> {
  return padaSesi("gabungSebagaiAkun", jalur, async (sesi) => {
    if (await tamuSaatIni(jalur.kode, sesi.id)) return BERHASIL;
    const akun = await pelangganSaatIni();
    if (!akun) return gagal("akun_belum_masuk");

    for (let urutan = 1; urutan <= MAKS_PAX + 1; urutan++) {
      const akhiran = urutan === 1 ? "" : ` ${urutan}`;
      // Dipotong per karakter agar emoji tidak terbelah.
      const nama = [...akun.nama].slice(0, BATAS.namaTamu - akhiran.length).join("").trim() + akhiran;
      try {
        await daftarkanTamu(jalur.kode, sesi.id, nama);
        return BERHASIL;
      } catch (e) {
        if ((e as { constraint_name?: string }).constraint_name !== "tamu_nama_unik_per_sesi") throw e;
      }
    }
    return gagal("nama_dipakai");
  });
}

export async function kirimPesanan(jalur: Jalur, isi: IsiPesanan): Promise<Hasil> {
  const pesanan = periksaPesanan(isi);
  if ("galat" in pesanan) return gagal(pesanan.galat);
  const { item, catatan } = pesanan.data;
  const kode = [...new Set(item.map((i) => i.kode))];

  return sebagaiTamu("kirimPesanan", jalur, (sesi, tamu) =>
    sql.begin(async (tx): Promise<Hasil> => {
      // Kunci sesi lebih dulu, urutannya sama dengan trigger pesanan dan tutup meja.
      await tx`select 1 from public.sesi where id = ${sesi.id} for no key update`;
      // for share: menu tidak bisa ditandai habis atau dihapus sampai pesanan tersimpan.
      const menu = await tx<Pick<Menu, "kode" | "nama_id" | "nama_en" | "harga" | "habis">[]>`
        select kode, nama_id, nama_en, harga, habis from public.menu
        where kode in ${tx(kode)} and dihapus_pada is null
        for share
      `;
      const peta = new Map(menu.map((m) => [m.kode, m]));
      if (peta.size < kode.length) return gagal("menu_tidak_ada");
      if (menu.some((m) => m.habis)) return gagal("menu_habis");

      const [{ id }] = await tx<{ id: string }[]>`
        insert into public.pesanan (sesi_id, tamu_id, atas_nama, catatan)
        values (${sesi.id}, ${tamu.id}, ${tamu.nama}, ${catatan ?? null})
        returning id
      `;
      const baris = item.map((i) => {
        const { nama_id, nama_en, harga } = peta.get(i.kode)!;
        return { pesanan_id: id, menu_kode: i.kode, nama_id, nama_en, harga, jumlah: i.jumlah, catatan: i.catatan ?? null };
      });
      await tx`insert into public.item_pesanan ${tx(baris)}`;
      return BERHASIL;
    }),
  );
}

export async function panggilPelayan(jalur: Jalur, alasan: Panggilan): Promise<Hasil> {
  if (!PANGGILAN.includes(alasan)) return gagal("data_tidak_valid");

  return sebagaiTamu("panggilPelayan", jalur, async (sesi) => {
    if (sesi.meja === null) return gagal("hanya_dine_in");
    // Panggilan yang masih menunggu tidak ditimpa.
    const [baris] = await sql<{ panggilan: Panggilan }[]>`
      update public.sesi
      set panggilan = coalesce(panggilan, ${alasan}),
        cara_bayar = case when panggilan is null then null else cara_bayar end
      where id = ${sesi.id} and ditutup_pada is null
      returning panggilan
    `;
    if (!baris) return gagal("sesi_tertutup");
    return baris.panggilan === alasan ? BERHASIL : gagal("sudah_dipanggil");
  });
}

// Bayar di kasir menimpa panggilan lain karena sekaligus meminta pelayan datang.
// QRIS yang masih menunggu dibatalkan dulu agar tidak terbayar dua kali.
export async function bayarDiKasir(jalur: Jalur, cara: CaraBayar): Promise<Hasil> {
  if (!CARA_BAYAR.includes(cara)) return gagal("data_tidak_valid");

  return sebagaiTamu("bayarDiKasir", jalur, async (sesi) => {
    const batal = await batalkanQrisSesi(sesi.id);
    if (!batal.ok) return batal;

    return sql.begin(async (tx): Promise<Hasil> => {
      // Kunci sesi agar tagihan tidak dilunasi di antara pemeriksaan dan panggilan.
      const [buka] = await tx`
        select 1 from public.sesi where id = ${sesi.id} and ditutup_pada is null for no key update
      `;
      if (!buka) return gagal("sesi_tertutup");
      const [tagihan] = await tx`
        select 1 from public.v_pesanan where sesi_id = ${sesi.id} and not lunas and total > 0 limit 1
      `;
      if (!tagihan) return gagal("tagihan_kosong");

      await tx`update public.sesi set panggilan = 'bill', cara_bayar = ${cara} where id = ${sesi.id}`;
      return BERHASIL;
    });
  });
}

export async function mulaiQris(jalur: Jalur): Promise<Hasil> {
  return sebagaiTamu("mulaiQris", jalur, async (sesi) => {
    const hasil = await mulaiQrisSesi(sesi.id);
    // Pelanggan beralih ke QRIS, jadi pelayan tidak perlu datang untuk menagih.
    if (hasil.ok) {
      await sql`update public.sesi set panggilan = null, cara_bayar = null where id = ${sesi.id} and panggilan = 'bill'`;
    }
    return hasil;
  });
}

// Simulasi: pernyataan pelanggan langsung dianggap lunas.
export async function konfirmasiBayar(jalur: Jalur): Promise<Hasil> {
  return sebagaiTamu("konfirmasiBayar", jalur, (sesi) => konfirmasiQrisSesi(sesi.id));
}

export async function batalkanQris(jalur: Jalur): Promise<Hasil> {
  return sebagaiTamu("batalkanQris", jalur, (sesi) => batalkanQrisSesi(sesi.id));
}
