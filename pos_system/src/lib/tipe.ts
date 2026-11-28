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
export type StatusDapur = Extract<StatusPesanan, "dimasak" | "siap">;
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

export type DataMenu = Pick<Menu, "nama_id" | "nama_en" | "ket_id" | "ket_en" | "harga" | "kategori" | "sub" | "jenis">;
export type DataAkun = Pick<Staf, "nama" | "pengguna" | "peran" | "aktif">;

export type KodeGalat =
  | "isian_kosong"
  | "masuk_gagal"
  | "terlalu_sering"
  | "data_tidak_valid"
  | "nama_wajib"
  | "nama_terlalu_panjang"
  | "ket_terlalu_panjang"
  | "harga_tidak_valid"
  | "kategori_tidak_valid"
  | "sub_tidak_valid"
  | "menu_tidak_ada"
  | "pengguna_tidak_valid"
  | "pengguna_dipakai"
  | "peran_tidak_valid"
  | "sandi_tidak_valid"
  | "sandi_lemah"
  | "akun_tidak_ada"
  | "admin_terakhir"
  | "kode_tidak_dikenal"
  | "meja_tidak_aktif"
  | "sesi_tertutup"
  | "sesi_penuh"
  | "belum_gabung"
  | "nama_dipakai"
  | "pesanan_kosong"
  | "pesanan_terlalu_banyak"
  | "jumlah_tidak_valid"
  | "catatan_terlalu_panjang"
  | "menu_habis"
  | "take_away_satu_pesanan"
  | "hanya_dine_in"
  | "sudah_dipanggil"
  | "tagihan_kosong"
  | "pax_tidak_valid"
  | "pax_di_bawah_tamu"
  | "meja_tidak_ada"
  | "meja_sudah_aktif"
  | "pesanan_belum_selesai"
  | "sesi_ada_pesanan"
  | "status_pesanan_berubah"
  | "panggilan_berubah"
  | "layanan_gagal";

export type Hasil = { ok: true } | { ok: false; galat: KodeGalat };

// Alamat halaman pelanggan: kode meja untuk dine_in, kode sesi untuk take_away.
export type Jalur = { jenis: JenisSesi; kode: string };

export type IsiPesanan = {
  item: { kode: string; jumlah: number; catatan?: string }[];
  catatan?: string;
};

export type MenuPelanggan = Omit<Menu, "dihapus_pada">;

export type PesananTamu = {
  nomor: number;
  atasNama: string;
  milikSaya: boolean;
  status: StatusPesanan;
  lunas: boolean;
  total: number;
  catatan: string | null;
  dibuatPada: string;
  item: Pick<ItemPesanan, "menu_kode" | "nama_id" | "nama_en" | "harga" | "jumlah" | "catatan">[];
};

// meja terisi untuk dine_in, kodeAmbil untuk take_away.
type Tempat = { meja: number | null; kodeAmbil: string | null };

export type KeadaanPelanggan =
  | { keadaan: "tidak_dikenal" }
  | { keadaan: "tidak_aktif"; meja: number }
  | { keadaan: "tertutup"; kodeAmbil: string }
  | (Tempat & { keadaan: "belum_gabung" | "penuh"; pax: number; terisi: number; menu: MenuPelanggan[] })
  | (Tempat & {
      keadaan: "bergabung";
      pax: number;
      saya: string;
      tamu: string[];
      panggilan: Panggilan | null;
      caraBayar: CaraBayar | null;
      pesanan: PesananTamu[];
      tagihan: number;
      menu: MenuPelanggan[];
    });

type RingkasanPesanan = { jumlahPesanan: number; belumDiantar: number; tagihan: number };

export type MejaPelayan = {
  no: number;
  kodeQr: string;
  sesi:
    | (RingkasanPesanan & {
        pax: number;
        tamu: string[];
        panggilan: Panggilan | null;
        caraBayar: CaraBayar | null;
        dibukaPada: string;
      })
    | null;
};

export type BawaPulang = RingkasanPesanan & {
  kodeQr: string;
  kodeAmbil: string;
  nama: string | null;
  dibukaPada: string;
};

export type PesananStaf = Tempat & Omit<PesananTamu, "milikSaya"> & { id: Id };

export type DataDapur = { pesanan: PesananStaf[]; menu: MenuPelanggan[] };

export type DataPelayan = DataDapur & { meja: MejaPelayan[]; bawaPulang: BawaPulang[] };

export type TugasPelayan =
  | { jenis: "panggilan"; meja: number; panggilan: Panggilan; caraBayar: CaraBayar | null }
  | { jenis: "antar"; pesanan: PesananStaf }
  | { jenis: "tanya"; meja: number; tagihan: number };

export type HasilBawaPulang = { ok: true; kode: string } | { ok: false; galat: KodeGalat };
