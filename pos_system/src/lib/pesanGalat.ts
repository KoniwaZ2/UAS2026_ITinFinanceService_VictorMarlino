import { BATAS, MAKS_PAX } from "./konstanta";
import type { KodeGalat, Teks } from "./tipe";

export const PESAN_GALAT: Record<KodeGalat, Teks> = {
  isian_kosong: { id: "Isi nama pengguna dan sandi.", en: "Enter your username and password." },
  masuk_gagal: {
    id: "Nama pengguna atau sandi tidak cocok. Periksa lagi atau tanya admin.",
    en: "Username or password did not match. Check again or ask an admin.",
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
  foto_tidak_valid: {
    id: "Berkas ini tidak bisa dibaca sebagai gambar. Pilih foto JPG, PNG, atau WebP.",
    en: "This file could not be read as an image. Choose a JPG, PNG or WebP photo.",
  },
  foto_terlalu_besar: { id: "Ukuran foto masih terlalu besar. Pilih foto lain.", en: "The photo is still too large. Choose another one." },
  foto_gagal: { id: "Foto gagal disimpan. Coba lagi sebentar.", en: "The photo could not be saved. Try again shortly." },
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
  akun_tidak_ada: { id: "Akun ini sudah tidak ada. Muat ulang halaman.", en: "This account no longer exists. Reload the page." },
  admin_terakhir: {
    id: "Ini satu-satunya admin aktif. Aktifkan admin lain dulu, baru ubah peran atau status akun ini.",
    en: "This is the only active admin. Activate another admin before changing this account's role or status.",
  },
  kode_tidak_dikenal: { id: "QR ini tidak dikenal. Scan ulang atau tanya pelayan.", en: "This QR code is not recognised. Scan again or ask a waiter." },
  meja_maksimal: { id: `Jumlah meja sudah mencapai batas ${BATAS.meja}.`, en: `The table limit of ${BATAS.meja} has been reached.` },
  meja_tidak_aktif: {
    id: "Meja ini belum aktif. Minta pelayan mengaktifkannya, lalu scan ulang QR.",
    en: "This table is not active. Ask a waiter to activate it, then scan the QR again.",
  },
  sesi_tertutup: { id: "Pesanan untuk QR ini sudah ditutup. Tanya pelayan.", en: "Ordering for this QR code is closed. Ask a waiter." },
  sesi_penuh: {
    id: "Sudah penuh. Hubungi pelayan untuk menambah jumlah orang.",
    en: "Already full. Ask a waiter to raise the party size.",
  },
  belum_gabung: { id: "Masukkan nama dulu untuk bergabung.", en: "Enter your name to join first." },
  nama_dipakai: { id: "Nama itu sudah dipakai di meja ini. Pakai nama lain.", en: "That name is already taken at this table. Use another one." },
  pesanan_kosong: { id: "Belum ada item. Tambahkan dari menu.", en: "No items yet. Add something from the menu." },
  pesanan_terlalu_banyak: {
    id: `Paling banyak ${BATAS.barisPesanan} baris item dalam satu pesanan.`,
    en: `One order can hold up to ${BATAS.barisPesanan} item lines.`,
  },
  jumlah_tidak_valid: { id: `Jumlah tiap item 1 sampai ${BATAS.jumlahItem}.`, en: `Each item quantity must be 1 to ${BATAS.jumlahItem}.` },
  catatan_terlalu_panjang: {
    id: `Catatan item paling banyak ${BATAS.catatanItem} karakter, catatan pesanan ${BATAS.catatanPesanan}.`,
    en: `Item notes can be up to ${BATAS.catatanItem} characters, order notes ${BATAS.catatanPesanan}.`,
  },
  menu_habis: { id: "Ada menu yang baru saja habis. Keluarkan, lalu kirim lagi.", en: "Something just sold out. Remove it, then send again." },
  take_away_satu_pesanan: {
    id: "QR bawa pulang hanya untuk satu pesanan. Minta QR baru untuk memesan lagi.",
    en: "A take away QR holds one order. Ask for a new QR to order again.",
  },
  hanya_dine_in: { id: "Fitur ini hanya untuk makan di sini.", en: "This is only available when dining in." },
  sudah_dipanggil: { id: "Pelayan sudah dipanggil.", en: "A waiter has already been called." },
  tagihan_kosong: { id: "Tidak ada tagihan yang perlu dibayar.", en: "There is nothing to pay." },
  pax_tidak_valid: { id: `Jumlah orang 1 sampai ${MAKS_PAX}.`, en: `Party size must be 1 to ${MAKS_PAX}.` },
  pax_di_bawah_tamu: {
    id: "Jumlah orang tidak bisa lebih kecil dari tamu yang sudah bergabung.",
    en: "Party size cannot be lower than the guests who already joined.",
  },
  meja_tidak_ada: { id: "Meja ini tidak ada. Muat ulang halaman.", en: "This table does not exist. Reload the page." },
  meja_sudah_aktif: { id: "Meja ini sudah aktif.", en: "This table is already active." },
  pesanan_belum_selesai: {
    id: "Belum bisa ditutup. Semua pesanan harus sudah diantar.",
    en: "Cannot close yet. Every order must be served.",
  },
  sesi_ada_pesanan: { id: "Tidak bisa dibatalkan karena sudah ada pesanan.", en: "Cannot cancel because an order already exists." },
  alasan_tidak_valid: {
    id: `Isi alasan ${BATAS.alasanMin} sampai ${BATAS.alasanMaks} karakter.`,
    en: `Enter a reason of ${BATAS.alasanMin} to ${BATAS.alasanMaks} characters.`,
  },
  status_pesanan_berubah: {
    id: "Status pesanan ini sudah berubah. Periksa daftar terbaru.",
    en: "This order's status has already changed. Check the latest list.",
  },
  panggilan_berubah: { id: "Panggilan meja ini sudah berubah. Periksa lagi.", en: "This table's call has changed. Check it again." },
  belum_dibayar: {
    id: "Masih ada tagihan yang belum lunas. Terima pembayarannya dulu.",
    en: "There is still an unpaid bill. Take the payment first.",
  },
  pembayaran_menunggu: {
    id: "Masih ada pembayaran QRIS yang menunggu. Selesaikan atau batalkan dulu.",
    en: "A QRIS payment is still pending. Complete or cancel it first.",
  },
  jumlah_berubah: { id: "Total tagihan sudah berubah. Periksa jumlah terbaru.", en: "The total has changed. Check the new amount." },
  qris_berakhir: { id: "Waktu pembayaran sudah habis atau dibatalkan. Tekan Bayar lagi.", en: "The payment time ran out or was cancelled. Press Pay again." },
  email_dipakai: { id: "Email ini sudah terdaftar. Masuk saja, atau pakai email lain.", en: "This email is already registered. Sign in, or use another one." },
  email_tidak_valid: { id: "Isi alamat email yang benar.", en: "Enter a valid email address." },
  telepon_tidak_valid: {
    id: "Isi nomor HP 8 sampai 15 angka. Contoh: 081234567890.",
    en: "Enter a phone number of 8 to 15 digits. Example: 081234567890.",
  },
  sandi_tidak_sama: { id: "Kedua sandi belum sama.", en: "The two passwords do not match." },
  isian_pelanggan_kosong: { id: "Isi email yang benar dan sandi.", en: "Enter a valid email and your password." },
  masuk_pelanggan_gagal: { id: "Email atau sandi tidak cocok.", en: "Email or password did not match." },
  kunci_belum_siap: {
    id: "Pendaftaran belum bisa dipakai karena kunci enkripsi (data/kunci.key) rusak. Anda tetap bisa memesan tanpa akun.",
    en: "Registration is unavailable because the encryption key (data/kunci.key) is damaged. You can still order without an account.",
  },
  akun_belum_masuk: {
    id: "Anda sudah keluar dari akun. Masuk lagi atau ketik nama untuk bergabung.",
    en: "You are signed out. Sign in again or type a name to join.",
  },
  layanan_gagal: { id: "Layanan sedang bermasalah. Coba lagi sebentar.", en: "The service is having trouble. Try again shortly." },
};
