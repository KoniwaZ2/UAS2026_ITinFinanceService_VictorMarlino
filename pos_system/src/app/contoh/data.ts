import type { StaticImageData } from "next/image";
import ayamKremes from "./_aset/ayam-kremes.jpg";
import ayamBakar from "./_aset/ayam-bakar.jpg";
import ayamLalapan from "./_aset/ayam-lalapan.jpg";
import tempe from "./_aset/tempe.jpg";
import tahu from "./_aset/tahu.jpg";
import sambal from "./_aset/sambal.jpg";
import esTeh from "./_aset/es-teh.jpg";
import esCendol from "./_aset/es-cendol.jpg";
import pisangGoreng from "./_aset/pisang-goreng.jpg";
import sopAyam from "./_aset/sop-ayam.jpg";

export type Teks = { id: string; en: string };
export type Bahasa = keyof Teks;
export type T = (id: string, en: string) => string;

export type Kategori = "makanan" | "minuman" | "dessert";

export type Menu = {
  kode: string;
  nama: Teks;
  ket: Teks;
  harga: number;
  kategori: Kategori;
  sub?: string;
  jenis?: string;
  foto?: StaticImageData;
};

export type Baris = { kode: string; nama: Teks; harga: number; jumlah: number; oleh: string; catatan?: string };
export type StatusPesanan = "baru" | "dimasak" | "siap" | "diantar";
export type Pesanan = {
  no: number;
  meja: number | null;
  atasNama: string;
  baris: Baris[];
  status: StatusPesanan;
  lunas: boolean;
  catatan?: string;
  kode?: string;
};

export type Panggilan = "bantuan" | "bill" | "tambah";
export type Meja = { no: number; aktif: boolean; pax: number; tamu: string[]; panggilan: Panggilan | null; caraBayar?: "tunai" | "kartu" };

export type Peran = "admin" | "pelayan" | "dapur";
// Tanpa kata sandi: aplikasi sebenarnya menyerahkannya ke Supabase Auth.
export type Akun = { kode: string; nama: string; pengguna: string; peran: Peran; aktif: boolean };

export const PERAN_AKUN: Record<Peran, Teks> = {
  admin: { id: "Admin", en: "Admin" },
  pelayan: { id: "Pelayan", en: "Waiter" },
  dapur: { id: "Dapur", en: "Kitchen" },
};

export const AKUN_AWAL: Akun[] = [
  { kode: "a1", nama: "Sari Wulandari", pengguna: "sari", peran: "admin", aktif: true },
  { kode: "a2", nama: "Ratih", pengguna: "ratih", peran: "pelayan", aktif: true },
  { kode: "a3", nama: "Budi", pengguna: "budi", peran: "dapur", aktif: true },
  { kode: "a4", nama: "Agus Pratama", pengguna: "agus", peran: "pelayan", aktif: false },
];

export const MEJA_PELANGGAN = 7;
export const MAKS_PAX = 8;
export const ALAMAT = "Jl. Contoh No. 1, Jakarta";

export const KATEGORI: Record<Kategori, Teks> = {
  makanan: { id: "Makanan", en: "Food" },
  minuman: { id: "Minuman", en: "Drinks" },
  dessert: { id: "Dessert", en: "Dessert" },
};

export type Simpul = { kode: string; nama: Teks; anak?: Simpul[] };

export const SUB: Partial<Record<Kategori, Simpul[]>> = {
  makanan: [
    {
      kode: "ayam",
      nama: { id: "Ayam", en: "Chicken" },
      anak: [
        { kode: "goreng", nama: { id: "Goreng", en: "Fried" } },
        { kode: "bakar", nama: { id: "Bakar", en: "Grilled" } },
        { kode: "sop", nama: { id: "Sop", en: "Soup" } },
      ],
    },
    { kode: "pendamping", nama: { id: "Pendamping", en: "Sides" } },
  ],
};

export const MENU_AWAL: Menu[] = [
  {
    kode: "kremes",
    nama: { id: "Ayam Goreng Kremes", en: "Fried Chicken with Kremes" },
    ket: { id: "Ayam ungkep bumbu kuning, taburan kremes, sambal terasi.", en: "Turmeric-braised chicken, crispy flakes, shrimp paste sambal." },
    harga: 24000,
    kategori: "makanan",
    sub: "ayam",
    jenis: "goreng",
    foto: ayamKremes,
  },
  {
    kode: "bakar",
    nama: { id: "Ayam Bakar Rujak", en: "Rujak Grilled Chicken" },
    ket: { id: "Dibakar dengan bumbu rujak yang pedas manis.", en: "Grilled with a sweet and spicy rujak glaze." },
    harga: 26000,
    kategori: "makanan",
    sub: "ayam",
    jenis: "bakar",
    foto: ayamBakar,
  },
  {
    kode: "komplit",
    nama: { id: "Paket Ayam Komplit", en: "Full Chicken Set" },
    ket: { id: "Ayam goreng, tahu, tempe, dan ati.", en: "Fried chicken, tofu, tempeh and liver." },
    harga: 32000,
    kategori: "makanan",
    sub: "ayam",
    jenis: "goreng",
    foto: ayamLalapan,
  },
  {
    kode: "sop",
    nama: { id: "Sop Ayam", en: "Chicken Soup" },
    ket: { id: "Kuah kaldu bening, daun bawang, disajikan hangat.", en: "Clear broth with spring onion, served warm." },
    harga: 22000,
    kategori: "makanan",
    sub: "ayam",
    jenis: "sop",
    foto: sopAyam,
  },
  {
    kode: "tempe",
    nama: { id: "Tempe Goreng", en: "Fried Tempeh" },
    ket: { id: "Tiga potong, bumbu bawang ketumbar.", en: "Three pieces, garlic and coriander." },
    harga: 7000,
    kategori: "makanan",
    sub: "pendamping",
    foto: tempe,
  },
  {
    kode: "tahu",
    nama: { id: "Tahu Crispy", en: "Crispy Tofu" },
    ket: { id: "Tahu potong dadu berbalut tepung renyah.", en: "Diced tofu in a crunchy coating." },
    harga: 9000,
    kategori: "makanan",
    sub: "pendamping",
    foto: tahu,
  },
  {
    kode: "lalapan",
    nama: { id: "Sambal dan Lalapan", en: "Sambal and Raw Greens" },
    ket: { id: "Timun, kemangi, tomat, sambal dadak.", en: "Cucumber, basil, tomato, fresh sambal." },
    harga: 8000,
    kategori: "makanan",
    sub: "pendamping",
    foto: sambal,
  },
  {
    kode: "esteh",
    nama: { id: "Es Teh Manis", en: "Sweet Iced Tea" },
    ket: { id: "Teh melati, gula cair, es batu.", en: "Jasmine tea, syrup, ice." },
    harga: 6000,
    kategori: "minuman",
    foto: esTeh,
  },
  {
    kode: "cendol",
    nama: { id: "Es Cendol", en: "Iced Cendol" },
    ket: { id: "Cendol pandan, santan, gula aren.", en: "Pandan jelly, coconut milk, palm sugar." },
    harga: 12000,
    kategori: "dessert",
    foto: esCendol,
  },
  {
    kode: "pisang",
    nama: { id: "Pisang Goreng", en: "Fried Banana" },
    ket: { id: "Pisang matang digoreng berbalut tepung.", en: "Ripe banana fried in batter." },
    harga: 10000,
    kategori: "dessert",
    foto: pisangGoreng,
  },
];

export const MEJA_AWAL: Meja[] = Array.from({ length: 8 }, (_, i) => {
  const no = i + 1;
  if (no === 2) return { no, aktif: true, pax: 2, tamu: ["Dimas", "Ratih"], panggilan: "bantuan" };
  return { no, aktif: no === MEJA_PELANGGAN, pax: no === MEJA_PELANGGAN ? 3 : 0, tamu: [], panggilan: null };
});

const baris = (kode: string, jumlah: number, oleh: string): Baris => {
  const m = MENU_AWAL.find((x) => x.kode === kode)!;
  return { kode, nama: m.nama, harga: m.harga, jumlah, oleh };
};

export const PESANAN_AWAL: Pesanan[] = [
  { no: 41, meja: 2, atasNama: "Dimas", status: "dimasak", lunas: false, baris: [baris("kremes", 2, "Dimas"), baris("esteh", 2, "Ratih")] },
  { no: 42, meja: null, atasNama: "Yohana", status: "baru", lunas: true, baris: [baris("komplit", 1, "Yohana"), baris("lalapan", 1, "Yohana")] },
];

export const LAPORAN = {
  harian: { label: { id: "Harian", en: "Daily" }, pendapatan: 2847000, transaksi: 63, titik: [["10", 214], ["12", 691], ["14", 388], ["16", 247], ["18", 804], ["20", 503]] },
  mingguan: { label: { id: "Mingguan", en: "Weekly" }, pendapatan: 18365000, transaksi: 417, titik: [["Sen", 2104], ["Sel", 1987], ["Rab", 2276], ["Kam", 2218], ["Jum", 2931], ["Sab", 3842], ["Min", 3007]] },
  bulanan: { label: { id: "Bulanan", en: "Monthly" }, pendapatan: 74918000, transaksi: 1698, titik: [["M1", 17240], ["M2", 18365], ["M3", 19876], ["M4", 19437]] },
} as const;

export const TERLARIS: [string, number][] = [["kremes", 212], ["esteh", 187], ["tempe", 124], ["bakar", 96]];

export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");
export const total = (b: Baris[]) => b.reduce((s, x) => s + x.harga * x.jumlah, 0);
