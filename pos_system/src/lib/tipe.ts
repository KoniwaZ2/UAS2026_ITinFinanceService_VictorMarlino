export type Bahasa = "id" | "en";
export type Teks = Record<Bahasa, string>;
export type T = (id: string, en: string) => string;

export type Id = string;
// postgres.js memberi Date, JSON dari api/ memberi string.
export type Waktu = Date | string;

export type Peran = "admin" | "pelayan" | "dapur";
export type Kategori = "makanan" | "minuman" | "dessert";
export type JenisSesi = "dine_in" | "take_away";
export type Panggilan = "bantuan" | "bill" | "tambah";
export type CaraBayar = "tunai" | "kartu";
export type StatusPesanan = "baru" | "dimasak" | "siap" | "diantar";
export type MetodeBayar = "qris" | "tunai" | "kartu";
export type StatusBayar = "menunggu" | "lunas" | "gagal" | "kedaluwarsa";

export type Staf = {
  id: Id;
  nama: string;
  pengguna: string;
  peran: Peran;
  aktif: boolean;
};

export type Menu = {
  kode: string;
  nama_id: string;
  nama_en: string;
  ket_id: string;
  ket_en: string;
  harga: number;
  kategori: Kategori;
  sub: string | null;
  jenis: string | null;
  foto: string | null;
  habis: boolean;
  dihapus_pada: Waktu | null;
};

export type Meja = {
  no: number;
  kode_qr: string;
};

export type Sesi = {
  id: Id;
  jenis: JenisSesi;
  meja_no: number | null;
  kode_qr: string | null;
  pax: number | null;
  panggilan: Panggilan | null;
  cara_bayar: CaraBayar | null;
  dibuka_oleh: Id;
  dibuka_pada: Waktu;
  ditutup_pada: Waktu | null;
  alasan_tutup: string | null;
};

export type Tamu = {
  id: Id;
  sesi_id: Id;
  nama: string;
  token_hash: string;
  dibuat_pada: Waktu;
};

export type Pesanan = {
  id: Id;
  nomor: number;
  sesi_id: Id;
  tamu_id: Id | null;
  atas_nama: string;
  status: StatusPesanan;
  catatan: string | null;
  dibuat_pada: Waktu;
  pembayaran_id: Id | null;
};

export type ItemPesanan = {
  id: number;
  pesanan_id: Id;
  menu_kode: string;
  nama_id: string;
  nama_en: string;
  harga: number;
  jumlah: number;
  catatan: string | null;
};

export type Pembayaran = {
  id: Id;
  sesi_id: Id;
  metode: MetodeBayar;
  jumlah: number;
  status: StatusBayar;
  midtrans_order_id: string | null;
  diterima_oleh: Id | null;
  dibuat_pada: Waktu;
  lunas_pada: Waktu | null;
};
