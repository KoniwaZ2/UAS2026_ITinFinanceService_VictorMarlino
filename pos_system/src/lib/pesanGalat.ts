import { BATAS } from "./konstanta";
import type { KodeGalat, Teks } from "./tipe";

export const PESAN_GALAT: Record<KodeGalat, Teks> = {
  isian_kosong: { id: "Isi nama pengguna dan sandi.", en: "Enter your username and password." },
  masuk_gagal: {
    id: "Nama pengguna atau sandi tidak cocok. Periksa lagi atau tanya admin.",
    en: "Username or password did not match. Check again or ask an admin.",
  },
  terlalu_sering: {
    id: "Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.",
    en: "Too many attempts. Wait a few minutes, then try again.",
  },
  data_tidak_valid: { id: "Data tidak terbaca. Muat ulang halaman, lalu coba lagi.", en: "The data could not be read. Reload the page and try again." },
  nama_wajib: { id: "Nama wajib diisi.", en: "Enter a name." },
  nama_terlalu_panjang: { id: "Nama terlalu panjang.", en: "The name is too long." },
  ket_terlalu_panjang: {
    id: `Deskripsi paling banyak ${BATAS.ketMenu} karakter.`,
    en: `Descriptions can be up to ${BATAS.ketMenu} characters.`,
  },
  harga_tidak_valid: { id: "Isi angka lebih dari 0, tanpa titik. Contoh: 22000.", en: "Enter a number above 0, no separators. Example: 22000." },
  kategori_tidak_valid: { id: "Pilih kategori.", en: "Choose a category." },
  sub_tidak_valid: { id: "Pilih sub kategori dan jenis yang sesuai.", en: "Choose a matching subcategory and type." },
  menu_tidak_ada: { id: "Menu ini sudah tidak ada. Muat ulang halaman.", en: "This item no longer exists. Reload the page." },
  pengguna_tidak_valid: {
    id: `Nama pengguna ${BATAS.penggunaMin} sampai ${BATAS.penggunaMaks} karakter: huruf, angka, serta titik, garis bawah, atau tanda hubung di tengah.`,
    en: `Usernames take ${BATAS.penggunaMin} to ${BATAS.penggunaMaks} characters: letters, numbers, and a dot, underscore or hyphen in between.`,
  },
  pengguna_dipakai: { id: "Nama pengguna sudah dipakai. Pilih yang lain.", en: "That username is taken. Choose another." },
  peran_tidak_valid: { id: "Pilih peran.", en: "Choose a role." },
  sandi_tidak_valid: {
    id: `Sandi minimal ${BATAS.sandiMin} karakter, maksimal ${BATAS.sandiMaks}.`,
    en: `Passwords need ${BATAS.sandiMin} to ${BATAS.sandiMaks} characters.`,
  },
  sandi_lemah: {
    id: "Sandi terlalu mudah ditebak. Buat lebih panjang atau campur huruf dan angka.",
    en: "That password is too easy to guess. Make it longer or mix letters and numbers.",
  },
  akun_tidak_ada: { id: "Akun ini sudah tidak ada. Muat ulang halaman.", en: "This account no longer exists. Reload the page." },
  admin_terakhir: {
    id: "Ini satu-satunya admin aktif. Aktifkan admin lain dulu, baru ubah peran atau status akun ini.",
    en: "This is the only active admin. Activate another admin before changing this account's role or status.",
  },
  layanan_gagal: { id: "Layanan sedang bermasalah. Coba lagi sebentar.", en: "The service is having trouble. Try again shortly." },
};
