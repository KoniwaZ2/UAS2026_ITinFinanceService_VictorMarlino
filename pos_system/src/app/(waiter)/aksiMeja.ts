"use server";

import { refresh } from "next/cache";
import type { TransactionSql } from "postgres";
import { wajibStaf } from "@/src/lib/auth";
import { sql } from "@/src/lib/db";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import { batalkanQrisSesi, sinkronQris, tutupBilaSelesai } from "@/src/lib/pembayaran";
import type { CaraBayar, Hasil, HasilBawaPulang, Id, KodeGalat, Panggilan, SasaranSesi } from "@/src/lib/tipe";
import { kodeQrSah, paxSah, periksaAlasan, uuidSah } from "@/src/lib/validasi";

const mejaSah = (meja: unknown): meja is number =>
  typeof meja === "number" && Number.isInteger(meja) && meja > 0 && meja <= 32767;

const PANGGILAN: readonly string[] = ["bantuan", "bill", "tambah"] satisfies Panggilan[];
const CARA_BAYAR: readonly (string | null)[] = [null, "tunai", "kartu"] satisfies (CaraBayar | null)[];

function kodeGalat(konteks: string, e: unknown): KodeGalat {
  const { code, message, constraint_name } = (e ?? {}) as { code?: string; message?: string; constraint_name?: string };
  if (message === "pax_di_bawah_jumlah_tamu") return "pax_di_bawah_tamu";
  if (message === "pembayaran_menunggu" || message === "tagihan_kosong" || message === "jumlah_berubah" || message === "sesi_tertutup") {
    return message;
  }
  if (code === "23505" && constraint_name === "sesi_satu_terbuka_per_meja") return "meja_sudah_aktif";
  if (code === "23503" && constraint_name === "sesi_meja_no_fkey") return "meja_tidak_ada";
  catatGalat(konteks, e);
  return "layanan_gagal";
}

async function simpan(konteks: string, jalankan: () => Promise<Hasil>): Promise<Hasil> {
  let hasil: Hasil;
  try {
    hasil = await jalankan();
  } catch (e) {
    hasil = gagal(kodeGalat(konteks, e));
  }
  // Penolakan biasanya berarti layar pelayan sudah usang, jadi tetap disegarkan.
  if (hasil.ok || hasil.galat !== "layanan_gagal") refresh();
  return hasil;
}

// Sesi harus sudah dikunci agar hitungan tidak berubah sebelum dipakai.
async function hitungPesanan(tx: TransactionSql, sesiId: Id) {
  const [hitung] = await tx<{ jumlah: number; belumLunas: number; belumDiantar: number; menunggu: boolean }[]>`
    select count(*)::int as jumlah,
      (count(*) filter (where not lunas and total > 0))::int as "belumLunas",
      (count(*) filter (where status <> 'diantar'))::int as "belumDiantar",
      exists (select 1 from public.pembayaran where sesi_id = ${sesiId} and status = 'menunggu') as menunggu
    from public.v_pesanan where sesi_id = ${sesiId}
  `;
  return hitung;
}

// Pembayaran diperiksa lebih dulu: meja tidak boleh ditutup sebelum uangnya diterima.
function alasanTolakTutup({ belumLunas, belumDiantar, menunggu }: Awaited<ReturnType<typeof hitungPesanan>>): KodeGalat | null {
  if (menunggu) return "pembayaran_menunggu";
  if (belumLunas > 0) return "belum_dibayar";
  return belumDiantar > 0 ? "pesanan_belum_selesai" : null;
}

async function cariSesiSasaran(sasaran: SasaranSesi): Promise<Id | undefined> {
  const dari = (sasaran ?? {}) as { meja?: unknown; kodeQr?: unknown };
  let sesi: { id: Id } | undefined;
  if (mejaSah(dari.meja)) {
    [sesi] = await sql<{ id: Id }[]>`select id from public.sesi where meja_no = ${dari.meja} and ditutup_pada is null`;
  } else if (kodeQrSah(dari.kodeQr)) {
    [sesi] = await sql<{ id: Id }[]>`
      select id from public.sesi where jenis = 'take_away' and kode_qr = ${dari.kodeQr} and ditutup_pada is null
    `;
  }
  return sesi?.id;
}

// Tunai atau kartu (diproses di mesin EDC). `jumlah` adalah total yang tampil di layar pelayan.
export async function terimaPembayaran(sasaran: SasaranSesi, cara: CaraBayar, jumlah: number): Promise<Hasil> {
  const staf = await wajibStaf("pelayan");
  if (cara !== "tunai" && cara !== "kartu") return gagal("data_tidak_valid");
  if (!Number.isInteger(jumlah) || jumlah <= 0 || jumlah > 2147483647) return gagal("data_tidak_valid");

  return simpan("terimaPembayaran", async () => {
    const sesiId = await cariSesiSasaran(sasaran);
    if (!sesiId) return gagal("sesi_tertutup");
    // QRIS yang sudah lunas atau kedaluwarsa diselesaikan dulu; yang masih menunggu ditolak buat_pembayaran.
    await sinkronQris(sesiId, true);

    const ditutup = await sql.begin(async (tx) => {
      await tx`select public.buat_pembayaran(${sesiId}, ${cara}, ${staf.id}, null, ${jumlah})`;
      await tx`update public.sesi set panggilan = null, cara_bayar = null where id = ${sesiId} and panggilan = 'bill'`;
      return tutupBilaSelesai(tx, sesiId);
    });
    return { ok: true, ditutup };
  });
}

export async function batalkanQrisPelanggan(sasaran: SasaranSesi): Promise<Hasil> {
  await wajibStaf("pelayan");

  return simpan("batalkanQrisPelanggan", async () => {
    const sesiId = await cariSesiSasaran(sasaran);
    return sesiId ? batalkanQrisSesi(sesiId) : gagal("sesi_tertutup");
  });
}

export async function aktifkanMeja(meja: number, pax: number): Promise<Hasil> {
  const staf = await wajibStaf("pelayan");
  if (!mejaSah(meja)) return gagal("meja_tidak_ada");
  if (!paxSah(pax)) return gagal("pax_tidak_valid");

  return simpan("aktifkanMeja", async () => {
    await sql`
      insert into public.sesi (jenis, meja_no, pax, dibuka_oleh)
      values ('dine_in', ${meja}, ${pax}, ${staf.id})
    `;
    return BERHASIL;
  });
}

export async function ubahPax(meja: number, pax: number): Promise<Hasil> {
  await wajibStaf("pelayan");
  if (!mejaSah(meja)) return gagal("meja_tidak_ada");
  if (!paxSah(pax)) return gagal("pax_tidak_valid");

  return simpan("ubahPax", async () => {
    const { count } = await sql`update public.sesi set pax = ${pax} where meja_no = ${meja} and ditutup_pada is null`;
    return count ? BERHASIL : gagal("meja_tidak_aktif");
  });
}

export async function tutupMeja(meja: number): Promise<Hasil> {
  await wajibStaf("pelayan");
  if (!mejaSah(meja)) return gagal("meja_tidak_ada");

  return simpan("tutupMeja", () =>
    sql.begin(async (tx): Promise<Hasil> => {
      // Kunci sesi agar tidak ada pesanan atau tamu baru di antara pemeriksaan dan penutupan.
      const [sesi] = await tx<{ id: Id }[]>`
        select id from public.sesi where meja_no = ${meja} and ditutup_pada is null for no key update
      `;
      if (!sesi) return gagal("meja_tidak_aktif");

      const hitung = await hitungPesanan(tx, sesi.id);
      const alasan = alasanTolakTutup(hitung);
      if (alasan) return gagal(alasan);

      await tx`
        update public.sesi
        set ditutup_pada = now(), panggilan = null, cara_bayar = null,
          alasan_tutup = ${hitung.jumlah ? null : "tanpa_pesanan"}
        where id = ${sesi.id}
      `;
      return BERHASIL;
    }),
  );
}

export async function buatBawaPulang(): Promise<HasilBawaPulang> {
  const staf = await wajibStaf("pelayan");
  let kode: string;
  try {
    // kode_qr diisi trigger.
    const [sesi] = await sql<{ kode_qr: string }[]>`
      insert into public.sesi (jenis, pax, dibuka_oleh) values ('take_away', 1, ${staf.id}) returning kode_qr
    `;
    kode = sesi.kode_qr;
  } catch (e) {
    catatGalat("buatBawaPulang", e);
    return { ok: false, galat: "layanan_gagal" };
  }
  refresh();
  return { ok: true, kode };
}

export async function batalkanBawaPulang(kode: string): Promise<Hasil> {
  await wajibStaf("pelayan");
  if (!kodeQrSah(kode)) return gagal("kode_tidak_dikenal");

  return simpan("batalkanBawaPulang", () =>
    sql.begin(async (tx): Promise<Hasil> => {
      const [sesi] = await tx<{ id: Id }[]>`
        select id from public.sesi
        where jenis = 'take_away' and kode_qr = ${kode} and ditutup_pada is null
        for no key update
      `;
      if (!sesi) return gagal("sesi_tertutup");

      const [ada] = await tx`select 1 from public.pesanan where sesi_id = ${sesi.id} limit 1`;
      if (ada) return gagal("sesi_ada_pesanan");

      await tx`update public.sesi set ditutup_pada = now(), alasan_tutup = 'dibatalkan' where id = ${sesi.id}`;
      return BERHASIL;
    }),
  );
}

export async function tutupBawaPulang(kode: string): Promise<Hasil> {
  await wajibStaf("pelayan");
  if (!kodeQrSah(kode)) return gagal("kode_tidak_dikenal");

  return simpan("tutupBawaPulang", () =>
    sql.begin(async (tx): Promise<Hasil> => {
      const [sesi] = await tx<{ id: Id }[]>`
        select id from public.sesi
        where jenis = 'take_away' and kode_qr = ${kode} and ditutup_pada is null
        for no key update
      `;
      if (!sesi) return gagal("sesi_tertutup");

      // Sesi tanpa pesanan dibatalkan lewat batalkanBawaPulang.
      const hitung = await hitungPesanan(tx, sesi.id);
      const alasan = hitung.jumlah === 0 ? "pesanan_belum_selesai" : alasanTolakTutup(hitung);
      if (alasan) return gagal(alasan);

      await tx`update public.sesi set ditutup_pada = now(), panggilan = null, cara_bayar = null where id = ${sesi.id}`;
      return BERHASIL;
    }),
  );
}

// Khusus admin: sesi ditutup walau belum lunas atau belum diantar. Pesanan dan pembayaran tidak diubah.
export async function tutupPaksa(sasaran: SasaranSesi, alasan: string): Promise<Hasil> {
  const staf = await wajibStaf("admin");
  const isian = periksaAlasan(alasan);
  if ("galat" in isian) return gagal(isian.galat);

  return simpan("tutupPaksa", async () => {
    const sesiId = await cariSesiSasaran(sasaran);
    if (!sesiId) return gagal("sesi_tertutup");
    // Memanggil Midtrans, jadi dijalankan sebelum sesi dikunci.
    const batal = await batalkanQrisSesi(sesiId);
    if (!batal.ok) return batal;

    return sql.begin(async (tx): Promise<Hasil> => {
      const [buka] = await tx`select 1 from public.sesi where id = ${sesiId} and ditutup_pada is null for no key update`;
      if (!buka) return gagal("sesi_tertutup");
      // Pelanggan bisa saja membuat QRIS baru setelah pembatalan di atas.
      if ((await hitungPesanan(tx, sesiId)).menunggu) return gagal("pembayaran_menunggu");

      await tx`
        update public.sesi
        set ditutup_pada = now(), panggilan = null, cara_bayar = null,
          alasan_tutup = ${`paksa oleh ${staf.pengguna}: ${isian.data}`}
        where id = ${sesiId}
      `;
      return BERHASIL;
    });
  });
}

export async function tandaiDiantar(id: Id): Promise<Hasil> {
  await wajibStaf("pelayan");
  if (!uuidSah(id)) return gagal("data_tidak_valid");

  return simpan("tandaiDiantar", () =>
    sql.begin(async (tx): Promise<Hasil> => {
      // Sesi dikunci sebelum pesanan, urutannya sama dengan buat_pembayaran.
      const [sesi] = await tx<{ id: Id }[]>`
        select s.id from public.sesi s
        join public.pesanan p on p.sesi_id = s.id
        where p.id = ${id}
        for no key update of s
      `;
      if (!sesi) return gagal("status_pesanan_berubah");
      const { count } = await tx`
        update public.pesanan p set status = 'diantar'
        where p.id = ${id} and p.status = 'siap'
          and exists (select 1 from public.v_pesanan_dapur d where d.id = p.id)
      `;
      if (!count) return gagal("status_pesanan_berubah");
      return { ok: true, ditutup: await tutupBilaSelesai(tx, sesi.id) };
    }),
  );
}

// Hanya mengosongkan panggilan yang dilihat pelayan, agar panggilan baru dari tamu tidak ikut terhapus.
// Panggilan bill baru bisa ditangani setelah tidak ada lagi tagihan.
export async function tanganiPanggilan(meja: number, panggilan: Panggilan, caraBayar: CaraBayar | null): Promise<Hasil> {
  await wajibStaf("pelayan");
  if (!mejaSah(meja)) return gagal("meja_tidak_ada");
  if (!PANGGILAN.includes(panggilan) || !CARA_BAYAR.includes(caraBayar)) return gagal("data_tidak_valid");

  return simpan("tanganiPanggilan", () =>
    sql.begin(async (tx): Promise<Hasil> => {
      // Kunci sesi agar tidak ada pesanan baru di antara pemeriksaan tagihan dan pengosongan.
      const [sesi] = await tx<{ id: Id }[]>`
        select id from public.sesi
        where meja_no = ${meja} and ditutup_pada is null
          and panggilan = ${panggilan} and cara_bayar is not distinct from ${caraBayar}
        for no key update
      `;
      if (!sesi) return gagal("panggilan_berubah");
      if (panggilan === "bill" && (await hitungPesanan(tx, sesi.id)).belumLunas > 0) return gagal("belum_dibayar");

      await tx`update public.sesi set panggilan = null, cara_bayar = null where id = ${sesi.id}`;
      return BERHASIL;
    }),
  );
}
