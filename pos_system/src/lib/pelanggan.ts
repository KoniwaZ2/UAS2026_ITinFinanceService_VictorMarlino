import "server-only";
import { cookies } from "next/headers";
import { sql } from "./db";
import { menuAktif } from "./menu";
import { qrisTersedia } from "./midtrans";
import { sinkronQris } from "./pembayaran";
import { cariSesi, tamuSaatIni, tamuSesiTertutup } from "./tamu";
import type { Id, Jalur, KeadaanPelanggan, PesananTamu } from "./tipe";
import { jalurSah } from "./validasi";

async function pesananSesi(sesiId: Id, tamuId: Id): Promise<PesananTamu[]> {
  type Baris = Omit<PesananTamu, "item" | "dibuatPada"> & { id: Id; dibuat_pada: Date };
  const [pesanan, item] = await Promise.all([
    sql<Baris[]>`
      select id, nomor, atas_nama as "atasNama", coalesce(tamu_id = ${tamuId}, false) as "milikSaya",
        status, lunas, total, catatan, dibuat_pada
      from public.v_pesanan
      where sesi_id = ${sesiId}
      order by nomor
    `,
    sql<(PesananTamu["item"][number] & { pesanan_id: Id })[]>`
      select i.pesanan_id, i.menu_kode, i.nama_id, i.nama_en, i.harga, i.jumlah, i.catatan
      from public.item_pesanan i
      join public.pesanan p on p.id = i.pesanan_id
      where p.sesi_id = ${sesiId}
      order by i.id
    `,
  ]);

  return pesanan.map(({ id, dibuat_pada, ...p }) => ({
    ...p,
    dibuatPada: dibuat_pada.toISOString(),
    item: item
      .filter((i) => i.pesanan_id === id)
      .map(({ menu_kode, nama_id, nama_en, harga, jumlah, catatan }) => ({ menu_kode, nama_id, nama_en, harga, jumlah, catatan })),
  }));
}

// Dipakai halaman /meja dan /bawa-pulang serta api polling. Nama tamu dan pesanan hanya untuk yang sudah bergabung.
export async function keadaanPelanggan(jalur: Jalur): Promise<KeadaanPelanggan> {
  // Dibaca sebelum kueri agar halaman selalu dirender saat ada permintaan.
  await cookies();
  if (!jalurSah(jalur)) return { keadaan: "tidak_dikenal" };

  const cari = await cariSesi(jalur);
  if (cari.status === "tidak_dikenal") return { keadaan: "tidak_dikenal" };
  if (cari.status !== "terbuka") {
    const lama = await tamuSesiTertutup(jalur);
    // Meja kosong: hanya tamu lama yang dianggap tertutup, tamu baru diminta menunggu meja diaktifkan.
    if (cari.status === "tertutup" || lama) return { keadaan: "tertutup", dibayar: lama?.dibayar ?? false };
    return { keadaan: "tidak_aktif", meja: cari.meja };
  }

  const { id, meja, kodeAmbil, pax, panggilan, caraBayar } = cari.sesi;
  const [saya, tamu, menu] = await Promise.all([
    tamuSaatIni(jalur.kode, id),
    sql<{ nama: string }[]>`select nama from public.tamu where sesi_id = ${id} order by dibuat_pada`,
    menuAktif(),
  ]);

  if (!saya) {
    return {
      keadaan: tamu.length >= pax ? "penuh" : "belum_gabung",
      meja,
      kodeAmbil,
      pax,
      terisi: tamu.length,
      menu,
    };
  }

  // Didahulukan agar pembayaran yang baru lunas langsung terlihat di daftar pesanan.
  const qris = await sinkronQris(id);
  const pesanan = await pesananSesi(id, saya.id);
  return {
    keadaan: "bergabung",
    meja,
    kodeAmbil,
    pax,
    saya: saya.nama,
    tamu: tamu.map((t) => t.nama),
    panggilan,
    caraBayar,
    pesanan,
    tagihan: pesanan.reduce((n, p) => (p.lunas ? n : n + p.total), 0),
    qrisTersedia: qrisTersedia(),
    qris,
    menu,
  };
}
