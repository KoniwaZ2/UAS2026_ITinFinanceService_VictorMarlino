import { BATAS } from "@/src/lib/konstanta";
import type { Bahasa, JenisSesi, KeadaanPelanggan, MenuPelanggan, PesananTamu } from "@/src/lib/tipe";

export type DataPesan = Extract<KeadaanPelanggan, { menu: MenuPelanggan[] }>;
export type DataBergabung = Extract<KeadaanPelanggan, { keadaan: "bergabung" }>;

// Nama dan harga disalin agar item tetap terbaca bila menunya dihapus.
export type Baris = Pick<MenuPelanggan, "kode" | "nama_id" | "nama_en" | "harga"> & { jumlah: number; catatan: string };

export type Isi = Baris & { habis: boolean };

export const namaMenu = (m: { nama_id: string; nama_en: string }, bahasa: Bahasa) => (bahasa === "id" ? m.nama_id : m.nama_en);

export const porsiDari = (baris: { jumlah: number }[]) => baris.reduce((n, b) => n + b.jumlah, 0);
export const totalDari = (baris: { jumlah: number; harga: number }[]) => baris.reduce((n, b) => n + b.jumlah * b.harga, 0);

export const penuhItem = (jumlah: number) => jumlah >= BATAS.jumlahItem;

// Pesanan bawa pulang baru masuk dapur setelah lunas, jadi labelnya tidak boleh menyebut dapur.
export function labelStatus(p: Pick<PesananTamu, "status" | "lunas">, jenis: JenisSesi): [id: string, en: string, gaya: string] {
  const bawa = jenis === "take_away";
  if (p.status === "baru") {
    return bawa && !p.lunas ? ["Menunggu pembayaran", "Awaiting payment", ""] : ["Diterima dapur", "Received", "baru"];
  }
  if (p.status === "dimasak") return ["Sedang dimasak", "Cooking", ""];
  if (p.status === "siap") return ["Siap", "Ready", "siap"];
  return bawa ? ["Sudah diambil", "Picked up", ""] : ["Sudah diantar", "Served", ""];
}
