import { BATAS, DOMAIN_EMAIL_STAF, KATEGORI, MAKS_PAX, SUB } from "./konstanta";
import type { DataMenu, IsiPesanan, Jalur, Kategori, KodeGalat, Periode, Peran } from "./tipe";

const POLA_PENGGUNA = /^[a-z0-9]+([._-][a-z0-9]+)*$/;
const POLA_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const POLA_KODE_QR = /^[A-Za-z0-9_-]{32,128}$/;
const PERAN: readonly string[] = ["admin", "pelayan", "dapur"] satisfies Peran[];
const PERIODE: readonly unknown[] = ["harian", "mingguan", "bulanan"] satisfies Periode[];
const POLA_TANGGAL = /^2\d{3}-\d{2}-\d{2}$/;
const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POLA_TELEPON = /^\+?\d{8,15}$/;
// Hanya halaman menu di aplikasi ini, agar tidak bisa dipakai untuk mengalihkan ke tempat lain.
const POLA_TUJUAN = /^\/(meja|bawa-pulang)\/[A-Za-z0-9_-]{32,128}$/;
const POLA_TOKEN_EMAIL = /^[A-Za-z0-9_-]{16,256}$/;

type Periksa<T> = { data: T } | { galat: KodeGalat };

const teks = (nilai: unknown) => (typeof nilai === "string" ? nilai.trim() : "");

export const uuidSah = (nilai: unknown): nilai is string => typeof nilai === "string" && POLA_UUID.test(nilai);

export const kodeQrSah = (nilai: unknown): nilai is string => typeof nilai === "string" && POLA_KODE_QR.test(nilai);

export const paxSah = (nilai: unknown): nilai is number =>
  typeof nilai === "number" && Number.isInteger(nilai) && nilai >= 1 && nilai <= MAKS_PAX;

export const periodeSah = (nilai: unknown): nilai is Periode => PERIODE.includes(nilai);

// Tanggal yang tidak ada di kalender (mis. 2026-02-30) ditolak.
export function tanggalSah(nilai: unknown): nilai is string {
  if (typeof nilai !== "string" || !POLA_TANGGAL.test(nilai)) return false;
  const waktu = new Date(nilai);
  return !Number.isNaN(waktu.getTime()) && waktu.toISOString().startsWith(nilai);
}

export function jalurSah(nilai: unknown): nilai is Jalur {
  if (typeof nilai !== "object" || nilai === null) return false;
  const { jenis, kode } = nilai as Record<string, unknown>;
  return (jenis === "dine_in" || jenis === "take_away") && kodeQrSah(kode);
}

// Isian satu baris: karakter kendali dan spasi beruntun jadi satu spasi.
const satuBaris = (nilai: unknown) => teks(nilai).replace(/[\s\u0000-\u001f\u007f-\u009f]+/g, " ").trim();

export function periksaNamaTamu(nilai: unknown): Periksa<string> {
  const nama = satuBaris(nilai);
  if (!nama) return { galat: "nama_wajib" };
  if (nama.length > BATAS.namaTamu) return { galat: "nama_terlalu_panjang" };
  return { data: nama };
}

export function periksaAlasan(nilai: unknown): Periksa<string> {
  const alasan = satuBaris(nilai);
  if (alasan.length < BATAS.alasanMin || alasan.length > BATAS.alasanMaks) return { galat: "alasan_tidak_valid" };
  return { data: alasan };
}

export function periksaPesanan(masukan: unknown): Periksa<IsiPesanan> {
  if (typeof masukan !== "object" || masukan === null) return { galat: "data_tidak_valid" };
  const isi = masukan as Record<string, unknown>;
  if (!Array.isArray(isi.item)) return { galat: "data_tidak_valid" };
  if (isi.item.length === 0) return { galat: "pesanan_kosong" };
  if (isi.item.length > BATAS.barisPesanan) return { galat: "pesanan_terlalu_banyak" };

  const item: IsiPesanan["item"] = [];
  for (const baris of isi.item as unknown[]) {
    if (typeof baris !== "object" || baris === null) return { galat: "data_tidak_valid" };
    const { kode, jumlah, catatan } = baris as Record<string, unknown>;
    if (typeof kode !== "string" || !kode || kode.includes("\u0000")) return { galat: "menu_tidak_ada" };
    if (typeof jumlah !== "number" || !Number.isInteger(jumlah) || jumlah < 1 || jumlah > BATAS.jumlahItem) {
      return { galat: "jumlah_tidak_valid" };
    }
    const catatanItem = satuBaris(catatan);
    if (catatanItem.length > BATAS.catatanItem) return { galat: "catatan_terlalu_panjang" };
    item.push({ kode, jumlah, catatan: catatanItem || undefined });
  }

  const catatan = satuBaris(isi.catatan);
  if (catatan.length > BATAS.catatanPesanan) return { galat: "catatan_terlalu_panjang" };
  return { data: { item, catatan: catatan || undefined } };
}

export const sandiSah = (nilai: unknown): nilai is string =>
  typeof nilai === "string" &&
  nilai.length >= BATAS.sandiMin &&
  new TextEncoder().encode(nilai).length <= BATAS.sandiMaks;

export function bacaPengguna(nilai: unknown): string | null {
  const pengguna = teks(nilai).toLowerCase();
  const sah =
    pengguna.length >= BATAS.penggunaMin &&
    pengguna.length <= BATAS.penggunaMaks &&
    POLA_PENGGUNA.test(pengguna);
  return sah ? pengguna : null;
}

export const tujuanSah = (nilai: unknown): string | null =>
  typeof nilai === "string" && POLA_TUJUAN.test(nilai) ? nilai : null;

export const tokenEmailSah = (nilai: unknown): nilai is string => typeof nilai === "string" && POLA_TOKEN_EMAIL.test(nilai);

export function periksaEmail(nilai: unknown): Periksa<string> {
  const email = teks(nilai).toLowerCase();
  if (email.length > BATAS.email || !POLA_EMAIL.test(email)) return { galat: "email_tidak_valid" };
  const domain = email.slice(email.lastIndexOf("@") + 1).replace(/\.+$/, "");
  if (domain === DOMAIN_EMAIL_STAF || domain.endsWith(`.${DOMAIN_EMAIL_STAF}`)) return { galat: "email_staf" };
  return { data: email };
}

export function periksaPendaftaran(masukan: {
  email: unknown;
  nama: unknown;
  telepon: unknown;
}): Periksa<{ email: string; nama: string; telepon: string }> {
  const email = periksaEmail(masukan.email);
  if ("galat" in email) return email;
  const nama = satuBaris(masukan.nama);
  if (!nama) return { galat: "nama_wajib" };
  if (nama.length > BATAS.namaPelanggan) return { galat: "nama_terlalu_panjang" };
  const telepon = teks(masukan.telepon).replace(/[\s().-]/g, "");
  if (!POLA_TELEPON.test(telepon)) return { galat: "telepon_tidak_valid" };
  return { data: { email: email.data, nama, telepon } };
}

export function periksaAkun(masukan: unknown): Periksa<{ nama: string; pengguna: string; peran: Peran }> {
  if (typeof masukan !== "object" || masukan === null) return { galat: "data_tidak_valid" };
  const isi = masukan as Record<string, unknown>;

  const nama = teks(isi.nama);
  if (!nama) return { galat: "nama_wajib" };
  if (nama.length > BATAS.namaStaf) return { galat: "nama_terlalu_panjang" };
  const pengguna = bacaPengguna(isi.pengguna);
  if (!pengguna) return { galat: "pengguna_tidak_valid" };
  if (typeof isi.peran !== "string" || !PERAN.includes(isi.peran)) return { galat: "peran_tidak_valid" };

  return { data: { nama, pengguna, peran: isi.peran as Peran } };
}

export function periksaMenu(masukan: unknown): Periksa<DataMenu> {
  if (typeof masukan !== "object" || masukan === null) return { galat: "data_tidak_valid" };
  const isi = masukan as Record<string, unknown>;

  const nama_id = teks(isi.nama_id);
  const nama_en = teks(isi.nama_en);
  if (!nama_id || !nama_en) return { galat: "nama_wajib" };
  if (nama_id.length > BATAS.namaMenu || nama_en.length > BATAS.namaMenu) return { galat: "nama_terlalu_panjang" };

  const ket_id = teks(isi.ket_id);
  const ket_en = teks(isi.ket_en);
  if (ket_id.length > BATAS.ketMenu || ket_en.length > BATAS.ketMenu) return { galat: "ket_terlalu_panjang" };

  const harga = isi.harga;
  if (typeof harga !== "number" || !Number.isInteger(harga) || harga <= 0 || harga > BATAS.harga) {
    return { galat: "harga_tidak_valid" };
  }

  if (typeof isi.kategori !== "string" || !Object.hasOwn(KATEGORI, isi.kategori)) {
    return { galat: "kategori_tidak_valid" };
  }
  const kategori = isi.kategori as Kategori;

  const sub = teks(isi.sub) || null;
  const jenis = teks(isi.jenis) || null;
  const simpul = SUB[kategori]?.find((s) => s.kode === sub);
  if (sub && !simpul) return { galat: "sub_tidak_valid" };
  if (jenis && !simpul?.anak?.some((a) => a.kode === jenis)) return { galat: "sub_tidak_valid" };

  return { data: { nama_id, nama_en, ket_id, ket_en, harga, kategori, sub, jenis } };
}

// Jenis ditentukan dari isi berkas, bukan dari nama atau MIME kiriman.
export function jenisFoto(isi: Uint8Array) {
  const cocok = (mulai: number, pola: number[]) => pola.every((byte, i) => isi[mulai + i] === byte);
  if (cocok(0, [0xff, 0xd8, 0xff])) return { akhiran: "jpg", mime: "image/jpeg" };
  if (cocok(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { akhiran: "png", mime: "image/png" };
  // "RIFF", 4 byte ukuran, lalu "WEBP".
  if (cocok(0, [0x52, 0x49, 0x46, 0x46]) && cocok(8, [0x57, 0x45, 0x42, 0x50])) return { akhiran: "webp", mime: "image/webp" };
  return null;
}
