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

export const KUNCI_BAHASA = "bahasa";

// Berjalan di <head> sebelum halaman digambar. Atribut data-tunggu dilepas oleh SinkronBahasa.
export const SKRIP_BAHASA = `try{if(localStorage.getItem("${KUNCI_BAHASA}")==="en"){var d=document.documentElement;d.lang="en";d.setAttribute("data-tunggu","")}}catch(e){}`;
