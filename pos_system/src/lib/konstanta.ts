import type { Kategori, Teks } from "./tipe";

export const NAMA_RESTO = "Ayam Kremes Sedap";
// Alamat sementara, ganti dengan alamat asli.
export const ALAMAT = "Jl. Contoh No. 1, Jakarta";
export const MAKS_PAX = 8;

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

export const BUCKET_FOTO = "foto-menu";

export const KUNCI_BAHASA = "bahasa";

// Berjalan di <head> sebelum halaman digambar. Atribut data-tunggu dilepas oleh SinkronBahasa.
export const SKRIP_BAHASA = `try{if(localStorage.getItem("${KUNCI_BAHASA}")==="en"){var d=document.documentElement;d.lang="en";d.setAttribute("data-tunggu","")}}catch(e){}`;

// Supabase Auth butuh email; staf hanya mengenal nama pengguna.
export const DOMAIN_EMAIL_STAF = "staf.ayamkremes.local";

export const BATAS = {
  meja: 99,
  penggunaMin: 3,
  penggunaMaks: 30,
  sandiMin: 8,
  sandiMaks: 72,
  namaStaf: 60,
  namaPelanggan: 60,
  email: 254,
  telepon: 20,
  namaMenu: 80,
  ketMenu: 300,
  harga: 2147483647,
  // Di bawah batas body Server Action bawaan (1 MB).
  fotoByte: 900 * 1024,
  namaTamu: 20,
  catatanItem: 80,
  catatanPesanan: 120,
  jumlahItem: 20,
  barisPesanan: 30,
  alasanMin: 3,
  alasanMaks: 120,
} as const;
