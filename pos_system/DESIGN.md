# Desain Ayam Kremes Sedap

Panduan tampilan untuk POS dine-in dan bawa pulang. Contoh yang bisa diklik ada di route `/contoh` (`src/app/contoh/`). Dokumen ini mengikuti kode di folder itu. Jika tampilan berubah, perbarui bagian yang terkait.

Contoh hanya tampilan dengan data di memori. Batasannya ada di [bagian 10](#10-batas-contoh).

## 1. Arah desain

Pemakainya empat peran dengan kondisi berbeda.

| Peran | Perangkat | Kebutuhan utama |
|---|---|---|
| Pelanggan | HP sendiri | Pesan cepat, tahu isi keranjang satu meja |
| Dapur | Tablet atau monitor | Terbaca dari jarak 1 sampai 2 meter, satu ketukan per aksi (tujuan, belum diukur) |
| Pelayan | HP atau tablet | Tahu meja mana yang memanggil dan pesanan mana yang siap |
| Admin | Laptop | Angka penjualan dan pengelolaan menu |

Prinsip:

1. Putih sebagai dasar, kuning sebagai satu-satunya aksen, teks hitam.
2. Foto makanan asli, tanpa ilustrasi dekoratif. Ikon hanya menandai fungsi.
3. Denah kursi di layar pelanggan: jumlah kursi sama dengan jumlah orang yang diisi pelayan. Setiap HP yang bergabung mengisi satu kursi, sehingga batas tamu terlihat tanpa penjelasan.
4. Setiap aksi menyebut hasilnya: "Kirim ke dapur", "Mulai masak", "Tandai siap", "Sudah diantar", "Terima pembayaran".

## 2. Warna

| Token (`.aks`) | Nilai | Pemakaian |
|---|---|---|
| `--kuning` | `#ffc400` | Header, tombol utama, kursi terisi, status Baru, garis tab aktif, angka pada tombol Filter dan keranjang, grafik, menu admin aktif |
| `--kuning-muda` | `#fff4cc` | Alas denah kursi, petak meja yang perlu perhatian, kotak jenis pesanan, pilihan yang dipilih, latar ikon metode bayar |
| `--latar` | `#ffffff` | Latar halaman |
| `--permukaan` | `#ffffff` | Panel, kartu, tiket, lembar |
| `--teks` | `#000000` | Semua teks, cincin fokus, tab dan pilihan aktif, status Siap |
| `--redup` | `#525252` | Keterangan dan teks kedua |
| `--garis` | `#e5e5e5` | Pemisah, batas kartu, latar foto kosong, skeleton |
| `--kontrol` | `#8a8a8a` | Batas input, tombol sekunder, garis kursi kosong |

Nilai di luar token: `#fff` untuk teks di atas isian hitam, `rgb(0 0 0 / 0.55)` untuk latar lembar, dan dua bayangan di bagian 4.

Aturan:

- Teks di atas kuning selalu hitam. Kuning tidak dipakai sebagai warna teks.
- Teks putih hanya di atas isian hitam: tombol peran aktif, tab aktif, status Siap, dan angka di tab Tugas.
- Status tidak dibedakan dengan warna saja. Setiap status punya teks.
- Hanya tema terang: `color-scheme: light`.

## 3. Tipografi

Dua huruf dimuat lewat `next/font/google` di `src/app/contoh/layout.tsx`:

- Bricolage Grotesque (`--font-display`) untuk judul dan angka besar.
- Plus Jakarta Sans (`--font-body`) untuk isi, tombol, dan input.

| Peran | Huruf | Ukuran | Catatan |
|---|---|---|---|
| Judul halaman (`h1`) | Bricolage 800 | 32px (2rem) | Judul layar di dalam halaman 20,8px. Judul spanduk pelanggan 38,4px. Nama restoran di kartu info 17,6px |
| Judul bagian (`h2`) | Bricolage 700 | 20,8px (1.3rem) | Di dalam blok 17,6px. Subjudul pelanggan dan judul item 16px. Judul kartu tugas 19,2px |
| `h3` dan nama menu | Bricolage 700 | 16,8px (1.05rem) | Nama menu di kartu 16px |
| Angka besar | Bricolage 700 atau 800 | Denah 1.8rem (2rem sampai 3.5rem dari 701px). Ringkasan laporan 2rem. Total 1.2rem | |
| Isi | Plus Jakarta Sans 400 | 15px, tinggi baris 1,55 | |
| Tombol dan label | Plus Jakarta Sans 600 | 15px | |
| Keterangan | Plus Jakarta Sans 400 | 13px | Status, chip filter, catatan, deskripsi kartu menu |
| Terkecil | Plus Jakarta Sans 400 | 12px | Label kursi |
| Input | Plus Jakarta Sans 400 | 16px | Mencegah zoom otomatis di iOS |

Harga ditulis `Rp24.000` (fungsi `rupiah`). Tulis kalimat biasa, bukan huruf kapital semua. Kode bawa pulang ditulis apa adanya, misalnya `TA-001`.

## 4. Ruang, bentuk, dan gerak

### Jarak dan lebar

Jarak utama: 4, 8, 12, 16, 20, 28, 32px. Nilai lain yang juga dipakai di CSS: 14px (padding denah kursi), 18px (judul kategori), 24px (padding kartu polos dan jarak judul awal), 36px (kartu restoran yang menimpa spanduk), 52px (padding bawah spanduk), 84px (ruang bawah saat keranjang melayang tampil), dan 96px (ruang bawah halaman).

Lebar:

- Pelanggan: kolom `.hp` maksimal 440px, di tengah. Di layar lebih sempit mengikuti lebar layar.
- Dapur dan pelanggan: maksimal 1180px (pelanggan lebih sempit, lihat di atas). Pelayan dan admin memakai lebar layar penuh dengan padding tepi.
- Lembar bawah: `min(440px, 100%)`.
- Keranjang melayang: `min(416px, 100% - 24px)`.
- Kotak cari: 440px. Di admin 560px.
- Grafik laporan maksimal 760px. Menu terlaris maksimal 420px.
- Lebar minimum kolom: kartu tugas 300px, baris daftar admin 340px, kartu saran 250px, pilihan sakelar 230px.

### Radius

| Pemakaian | Nilai | Variabel |
|---|---|---|
| Tombol | 999px (pil) | `--radius-tombol` |
| Kartu, panel, lembar, tiket, petak meja, spanduk | 14px | `--radius-kartu` |
| Input, tombol kecil, foto menu | 10px | `--radius-input` |
| Titik kursi, lingkaran | 50% | |

Foto menu memakai 10px (`.foto`).

### Garis, bayangan, fokus

- Pemisah 1px `--garis`. Blok dipisah garis 8px `--garis` (`.blok`, `.rincianBayar`).
- Batas kontrol 1,5px. Pilihan yang dipilih memakai border kuning (metode bayar 2px).
- Bayangan hanya dua: keranjang melayang `0 8px 28px rgb(0 0 0 / 0.28)` dan panel bayar `0 -6px 24px rgb(0 0 0 / 0.14)`. Selain itu hierarki dibentuk dari garis dan jarak.
- Cincin fokus: `outline: 3px solid` hitam, offset 2px.

### Target sentuh

- Tombol dan input minimal 44px tinggi.
- Tab atas 48px. Baris pesanan pelayan 56px. Kotak keranjang 56px. Baris daftar admin 72px. Pilihan sakelar 48px.
- Petak meja 128px di HP. Dari 701px, 144px sampai 300px mengikuti lebar layar.

### Gerak

| Gerak | Nilai | Tempat | Saat `prefers-reduced-motion` |
|---|---|---|---|
| Kursi terisi | Skala 0,6 ke 1, 350ms, ease-out | `.kursi li[data-isi="true"]` | Berhenti |
| Tombol ditekan | Geser 1px ke bawah | `.aks button:active` | Tetap. Bukan animasi berulang |
| Skeleton | Kilau geser, 1,2 detik, berulang | `.kerangka` | Berhenti |
| Gulir ke kolom cari | Gulir halus | Tombol cari di foto header | Gulir langsung |

### Ikon

Pustaka: `@phosphor-icons/react`. Sebagian besar memakai `weight="bold"`. Ikon pembayaran, catatan, dan saran memakai bobot default. Ukuran dipakai 14 sampai 28px.

| Ikon | Dipakai untuk | Ukuran |
|---|---|---|
| `ArrowLeftIcon` | Tombol kembali di judul layar pelanggan | 20 |
| `BasketIcon` | Keranjang di kartu melayang, dengan angka | 26 |
| `BellRingingIcon` | Tombol panggil pelayan (pelanggan). Petak meja: Panggilan | 20, 18 |
| `BowlFoodIcon` | Petak meja: Antar | 18 |
| `CaretDownIcon`, `CaretUpIcon` | Buka dan tutup rincian total bayar | 14 |
| `CaretRightIcon` | Baris daftar admin dan baris Pesanan pelayan | 18 |
| `CashRegisterIcon` | Metode Bayar di kasir | 24 |
| `CheckCircleIcon` | Jenis pesanan (Makan di sini, Bawa pulang) | 20 |
| `ChartBarIcon`, `ForkKnifeIcon`, `UsersIcon` | Menu admin: Laporan, Menu, Akun. Ikon hanya tampil dari 701px | 22 |
| `CreditCardIcon`, `MoneyIcon`, `QrCodeIcon` | Pilihan bayar: kartu, tunai, QRIS | 24 |
| `FunnelSimpleIcon` | Tombol Filter | 20 |
| `GlobeIcon` | Ganti bahasa | 18 |
| `ImageIcon` | Pengganti foto menu yang belum punya foto | 24 |
| `MagnifyingGlassIcon` | Kolom cari, tombol cari di foto header | 20 |
| `MinusIcon`, `PlusIcon` | Jumlah item dan jumlah orang. `PlusIcon` juga untuk tombol Tambah item (16) dan tombol Menu, Akun (18) | 18, 16 |
| `NotePencilIcon` | Catatan item dan catatan lain | 16, 20 |
| `PencilSimpleIcon` | Tombol Ubah catatan item | 16 |
| `PlusCircleIcon` | Tombol tambah dari saran menu | 28 |
| `QuestionIcon` | Petak meja: Tanyakan | 18 |
| `ReceiptIcon` | Petak meja: Tagih | 18 |
| `TrashIcon` | Hapus menu | 20 |
| `WarningCircleIcon` | Pesan galat isian | 18 |
| `XIcon` | Tutup kolom cari (20). Hapus chip filter (14) | 20, 14 |

Aturan ikon:

- Tombol berikon tanpa teks wajib punya `aria-label`. Semua ikon dekoratif memakai `aria-hidden`.
- Aksi utama dan pilihan yang bisa disalahartikan tetap memakai teks. Ikon di petak meja selalu disertai teks.

### Aksesibilitas

- Target sentuh minimal 44px. Teks terkecil 12px.
- Aksi berikut selalu meminta konfirmasi lewat lembar dengan tombol Batal: Hapus menu, Atur ulang sandi (tiruan), Terima pembayaran (di tab Tugas dan lembar meja), dan Tutup meja.
- Kesalahan isian ditulis di bawah isiannya dengan ikon. Isian diberi `aria-invalid="true"`, dan fokus pindah ke isian pertama yang salah. Form nama pelanggan memakai `required` dari browser.
- Tautan "Lompat ke isi" (`.lompat`) muncul saat difokuskan dan menuju `#isi`.
- Kontrol yang difokuskan tidak tertutup header atau bilah bawah berkat `scroll-margin-block: 90px`. Kolom cari memakai `scroll-margin-top: 64px`.
- Lembar memakai `<dialog>` dengan `showModal`. Fokus kembali ke pemicunya saat ditutup. Lembar tanpa tombol Batal (layar "Selamat datang" meja) tidak bisa ditutup dengan Esc.
- Atribut ARIA yang dipakai: `aria-current` (peran, menu admin), `aria-pressed` (tab, filter, metode bayar), `aria-expanded` dan `aria-controls` (rincian total), `aria-haspopup="dialog"`, `role="status"` dan `role="alert"`, `aria-live="polite"` (jumlah orang), `aria-busy` (skeleton).
- Status selalu punya teks. Atribut `lang` di `.aks` mengikuti bahasa aktif.

## 5. Komponen

| Komponen | Kelas | Catatan |
|---|---|---|
| Tombol utama | `.utama` | Isian kuning, teks hitam. Satu aksi terpenting per blok |
| Tombol sekunder | `.garis` | Batas kontrol, latar putih atau transparan. Dipakai untuk Batal, Tutup, dan aksi kedua |
| Tombol kecil | `.kecil` | Tambah item, Ubah catatan (`.netral`) |
| Tombol bulat | `.bulat` | Kembali di judul layar, tutup kolom cari. 44px |
| Tombol ikon | `.ikon` | Ikon dengan atau tanpa teks |
| Bahasa | `.bahasa` | Di header, batas hitam |
| Header | `.kepala` | Kuning, menempel di atas saat digulir (layar di atas 860px). Berisi merek, pilihan peran, dan bahasa |
| Pilihan peran | `.peran` | Peran aktif berlatar hitam dengan teks putih (`aria-current`). Di 860px ke bawah berada di baris sendiri, empat kolom |
| Catatan contoh | `.catatan` | Keterangan contoh di bawah header |
| Foto header menu | `.spandukMenu` | Foto restoran rasio 16:10, tanpa judul di atas foto. Tombol cari dan lonceng di kanan atas. Setelah lonceng ditekan, tombol nonaktif, kuning, berlabel "Dipanggil" |
| Spanduk awal | `.spanduk` | Layar awal bawa pulang. Kuning, judul 38,4px, tombol bahasa putih |
| Kartu restoran | `.kartuResto` | Menimpa spanduk (margin atas -36px). Hanya nama dan alamat |
| Langkah | `.langkah` | Tiga lingkaran 48px: Pesan, Bayar, Ambil |
| Kartu info | `.info`, `.statistik`, `.infoJudul` | Nama dan alamat, lalu Tamu, Pesanan, Tagihan |
| Denah kursi | `.barisKursi`, `.kursi` | Alas kuning muda. Kursi terisi kuning berisi nama. Kursi kosong garis putus-putus |
| Pil nomor | `.nomorMeja` | Di bawah kartu info, bukan di dalamnya. Berisi nomor meja atau kode bawa pulang |
| Cari dan kategori | `.lengket`, `.barisCari`, `.tab`, `.tab.anak`, `.tab.jenis` | Menempel di bawah header (top 64px, atau top 0 di 860px ke bawah). Kategori garis bawah kuning. Sub kategori pil kuning. Jenis di dalam kotak kuning muda |
| Kotak cari | `.kotakCari` | Batas kontrol, ikon kaca pembesar di kiri |
| Kartu menu | `.kisi`, `.kartu` | Dua kolom. Foto persegi, nama, deskripsi, harga, tombol Tambah (`.tambah`, batas kuning 2px) |
| Jumlah | `.jumlah` | Menggantikan tombol Tambah setelah dipilih. Di item pesanan memakai lingkaran 28px. Di lembar meja dipakai untuk jumlah orang |
| Keranjang melayang | `.melayang` | Kotak keranjang (64px) dan bilah total. Tetap di bawah layar, di atas konten |
| Saran menu | `.saran` | Geser mendatar. Kartu 250px. Tombol tambah `.lingkar` 44px |
| Item pesanan | `.item`, `.judulItem`, `.catatanItem` | Nama, "Dipesan" dengan nama pemesan, catatan, harga, dan jumlah |
| Catatan lain | `.catatanLain` | Garis kiri kuning 4px |
| Rincian bayar | `.rincianBayar`, `.angka` | Subtotal, pesanan sebelumnya (jika ada), Total |
| Panel bayar | `.panelBayar` | Menempel di bawah, bayangan. Total di kiri, aksi di kanan |
| Metode bayar | `.metode` | Dua kartu 52px. Ikon di kotak kuning muda 44px. Yang dipilih berbatas kuning |
| Opsi bayar | `.opsiBayar` | Radio, label 52px. Yang dipilih berlatar kuning muda. Radio hitam |
| QRIS | `.qris` | Kotak garis putus-putus berisi teks placeholder |
| Lembar bawah | `.lembar` | `<dialog>`, sudut atas 14px, latar gelap 55%. Dipakai untuk Selamat datang, Bawa pulang, Panggil pelayan, Kirim pesanan, QRIS, catatan item, Filter, Konfirmasi, Meja, Pesanan, Menu, Akun |
| Tab atas | `.tabAtas` | Kolom sama lebar. Garis kuning 4px di tab aktif. Angka dalam pil hitam (`b`) |
| Menu admin | `.menuAdmin`, `.tataAdmin` | Dari 701px: kolom kiri `clamp(168px, 18vw, 220px)`, item berikon dan teks, item aktif kuning, menempel (top 76px, atau 12px di 701 sampai 860px). Di bawah 701px: tab atas tanpa ikon |
| Filter | `.cariSaring`, `.barisCari`, `.tombolSaring`, `.chip` | Kotak cari melebar, tombol Filter dengan angka filter aktif. Filter aktif tampil sebagai chip yang bisa dihapus (`.chip span`, kuning) |
| Kartu tugas | `.tugas` | Grid kolom minimal 300px, tidak meregang jika hanya satu. Asal, label status, rincian, tombol. Kontainer 560px ke atas: tombol minimal 260px |
| Baris pesanan pelayan | `.barisPesanan` | Seluruh baris tombol minimal 56px, dengan ikon panah. Membuka lembar lihat-saja |
| Petak meja | `.denah` | Nomor, keadaan, titik kursi, dan penanda perhatian. Garis putus-putus berarti kosong. Kuning muda berarti perlu perhatian |
| Isi lembar meja | `.bagianMeja` | Dipisah garis 1px |
| Label status | `.status` | Teks dengan warna. Lihat tabel di bawah |
| Daftar admin | `.daftar` | Baris yang bisa diketuk. Kolom minimal 340px, tinggi minimal 72px |
| Form lembar | `.formAdmin`, `.isian`, `.pilihan`, `.galat`, `.pratinjau`, `.sandi`, `.simpan` | Pilihan radio berbentuk tombol, tanpa dropdown. Tombol simpan menempel di bawah lembar |
| Tiket dapur | `.kolom`, `.tiket`, `.pesanDapur` | Tiga kolom dari 701px, satu kolom di bawahnya. Asal dan nomor, label status, item, catatan |
| Sakelar ketersediaan | `.sakelar` | Kotak centang per menu, minimal 48px. Label Habis atau Tersedia |
| Laporan | `.ringkas`, `.grafik`, `.laris`, `.duaKolom` | Grafik dan menu terlaris berdampingan di atas 1000px |

### Label status

| Status | Pelanggan | Dapur | Pelayan | Admin (lembar pesanan) | Tampilan |
|---|---|---|---|---|---|
| Baru | Diterima dapur | Baru | Baru | Baru | Kuning, teks hitam |
| Dimasak | Sedang dimasak | Dimasak | Dimasak | Dimasak | Batas kontrol |
| Siap | Siap | Siap | Siap diantar | Siap diantar | Hitam, teks putih |
| Diantar | Sudah diantar | Diantar | Sudah diantar | Sudah diantar | Batas kontrol |

Catatan: di lembar meja pelayan, pesanan Siap tampil sebagai tombol "Sudah diantar", bukan label. Pesanan yang sudah diantar memakai label "Diantar".

Lainnya:

- Panggilan di tab Tugas dan petak meja: label kuning (`data-status="baru"`).
- Antar di tab Tugas: label hitam (`data-status="siap"`).
- Tagihan di tab Tugas: label biasa.
- Akun nonaktif: label garis putus-putus, teks "Nonaktif".

### Filter

Aturan umum:

- Nilai awal semua filter adalah "Semua". Tidak ada chip dan tidak ada angka di tombol Filter.
- Filter selain "Semua" tampil sebagai chip. Angka di tombol Filter adalah jumlah filter aktif.
- Pilihan langsung berlaku. Tombol "Hapus semua filter" dan tombol tutup yang menyebut jumlah hasil ada di lembar.
- Filter dengan kolom cari dan tanpa hasil menampilkan kata yang dicari (lihat bagian 7).

Pola yang dipakai:

| Layar | Bentuk | Isi |
|---|---|---|
| Pelanggan, menu | Tab sebaris (inline), cari nama menu | Kategori: Semua, Makanan, Minuman, Dessert. Makanan: Semua, Ayam, Pendamping. Ayam: Semua Ayam, Goreng, Bakar, Sop |
| Dapur, ketersediaan | Tab sebaris (inline), cari nama menu | Sama dengan pelanggan |
| Pelayan, Tugas | Cari, lembar Filter | Jenis tugas (Semua, Panggilan, Antar pesanan, Terima tagihan). Jenis pesanan (Semua, Makan di sini, Bawa pulang). Status pesanan (Semua, Baru, Dimasak) |
| Pelayan, Meja | Cari, lembar Filter | Tampilkan meja: Semua meja, Perlu perhatian, Terisi, Kosong (dengan jumlah). Cari nomor meja atau nama tamu |
| Pelayan, Menu | Cari, lembar Filter | Kategori, sub kategori, jenis. Tidak ada filter ketersediaan (ketersediaan diatur dengan centang) |
| Admin, Menu | Cari, lembar Filter | Kategori, sub kategori, jenis (sesuai kategori), ketersediaan: Semua, Tersedia, Habis |
| Admin, Akun | Cari, lembar Filter | Cari nama atau nama pengguna. Peran: Semua, Admin, Pelayan, Dapur. Status: Semua, Aktif, Nonaktif |

Catatan filter Tugas: filter "Status pesanan" hanya mengatur bagian Pesanan. Kartu di Tugas tidak ikut difilter status.

## 6. Tata letak per peran

Tata letak pelanggan mengacu pada posisi kartu di [panduan Dine In ESB Order](https://help.esb.id/content/esb-order/117252216815688/117253200756808-cara-pesan-makan-dine-in-di-esb-order). Warna, logo, dan ilustrasinya tidak dipakai.

Di atas layar pelanggan ada bar "Simulasi scan" dengan tombol "QR meja 7" dan "QR bawa pulang baru". Bar ini hanya ada di contoh.

Header peran ada di semua layar: Pelanggan, Dapur, Pelayan, Admin. Pindah peran tidak menghapus keadaan layar pelanggan, tetapi filter dan tab di peran lain kembali ke awal.

### 6.1 Pelanggan

Satu kolom maksimal 440px di tengah, dengan empat langkah: Masuk, Menu, Pesanan, Bayar.

**Langkah 1. Masuk**

Dine-in (QR meja):

1. Scan QR meja 7 menampilkan menu.
2. Jika meja belum aktif, layar berisi judul "Meja 7 belum aktif" dan teks "Minta pelayan mengaktifkan meja ini, lalu scan ulang QR."
3. Jika meja aktif dan HP belum bergabung, lembar "Selamat datang" menutupi menu. Lembar ini hanya meminta nama:
   - Kolom "Nama panggilan": wajib, maksimal 20 karakter.
   - Keterangan: "Paling banyak {pax} HP bisa bergabung ke meja ini, sesuai jumlah orang dari pelayan."
   - Tombol "Lihat menu". Lembar tidak bisa ditutup.
4. Jika meja penuh, lembar "Meja penuh" tidak punya kolom nama. Isinya: "Meja ini sudah penuh (x dari y orang). Hubungi pelayan untuk menambah jumlah orang."

Bawa pulang:

1. Scan "QR bawa pulang baru" memberi kode baru: TA-001, TA-002, dan seterusnya.
2. Halaman awal berisi spanduk (tombol EN atau ID, judul "Ayam Kremes Sedap"), kartu restoran (foto, nama, alamat), "Kode bawa pulang: TA-001", "Cara pesan" (1 Pesan, 2 Bayar, 3 Ambil), dan tombol "Mulai pesan".
3. "Mulai pesan" membuka lembar "Bawa pulang" berisi kolom nama (wajib, maksimal 20 karakter) dan tombol "Lihat menu". Lembar ini bisa ditutup dengan Batal.

Setelah nama dimasukkan, menu memuat dengan kerangka empat kartu selama sekitar 900 ms.

**Langkah 2. Menu**

- Foto header rasio 16:10 (`foto-resto.jpg`, teks alternatif "Suasana ruang makan restoran"). Tombol cari dan, untuk dine-in, tombol lonceng ada di kanan atas.
- Kartu info: nama, alamat, lalu tiga angka: Tamu (dine-in: terisi/pax; bawa pulang: 1), Pesanan (jumlah pesanan meja atau bawa pulang ini, bisa dibuka), dan Tagihan (yang belum lunas).
- Dine-in: baris denah kursi dan tombol "Simulasikan HP lain bergabung". Tombol ini menambah satu tamu dan satu item acak ke keranjang atas nama tamu itu. Saat meja penuh, tombol nonaktif dengan teks "Meja penuh, HP lain ditolak".
- Pil "Nomor meja: 7" atau "Kode bawa pulang: TA-001" di bawah kartu info.
- Lengket: filter kategori dan kolom cari. Ikon cari di foto header membuka kolom cari, menggulir ke sana, dan memfokuskannya.
- Kisi menu per kategori (Makanan, Minuman, Dessert). Tombol "Tambah". Setelah ditambah, tombol berubah menjadi pengatur jumlah. Menu habis: tombol "Habis" nonaktif dan foto abu-abu.
- Kartu melayang muncul saat ada isi keranjang: ikon keranjang dengan angka, "Total" dengan jumlah, dan "Lihat pesanan (n)".
- Lonceng membuka lembar "Panggil pelayan" dengan tiga pilihan: "Minta bantuan", "Minta bill", "Pesan lagi". Pilihan langsung tercatat tanpa konfirmasi. Setelah itu lonceng nonaktif, kuning, berlabel "Dipanggil", sampai pelayan menandai "Sudah ditangani".

**Langkah 3. Pesanan**

- Judul di tengah dengan panah kembali ke menu.
- Bar jenis pesanan: "Makan di sini, Meja 7" atau "Bawa pulang, TA-001".
- "Cocok jadi teman makanmu": hingga lima menu selain sub kategori Ayam, yang tidak habis dan belum ada di keranjang. Bisa digeser mendatar.
- "Item pesanan (n)" dengan tombol "Tambah item". Setiap item menampilkan nama, "Dipesan" dengan nama pemesan, status habis bila ada, catatan, harga, dan jumlah. Hanya item milik sendiri yang bisa diubah jumlahnya dan dicatat (tombol "Ubah", catatan maksimal 80 karakter). Item tamu lain hanya menampilkan jumlah.
- Jika ada menu yang habis: "Ada menu yang baru saja habis." dan tombol "Keluarkan".
- "Catatan untuk dapur" (maksimal 120 karakter), muncul saat keranjang berisi.
- "Pesanan terkirim": semua pesanan meja atau bawa pulang ini, dengan nomor, isi, dan status.
- "Rincian pembayaran": Subtotal (jumlah item), "Pesanan sebelumnya, belum dibayar" (hanya jika ada tagihan), dan Total.
- Panel bawah:
  - Dine-in: "Pesanan satu meja digabung dalam satu bill."
  - Jika keranjang berisi: "Total pesanan" dan tombol "Kirim ke dapur" (nonaktif jika ada menu habis). Tombol ini membuka lembar "Kirim pesanan sekarang?" dengan "Periksa lagi" dan "Ya, kirim". Teks lembar menyebut pesanan tidak bisa diubah setelah dikirim.
  - Jika keranjang kosong: "Total bayar" dan tombol "Lanjut bayar" (nonaktif jika tagihan nol).

**Langkah 4. Bayar**

- Judul "Pembayaran". Blok "Anda memesan dari" berisi nama restoran, "Meja 7" atau kode bawa pulang, dan alamat.
- Jika tagihan nol: "Sudah lunas. Terima kasih."
- Metode: "Pembayaran online" (ikon QR) atau "Bayar di kasir" (ikon kasir).
- Pembayaran online: pilihan QRIS terpilih. Tombol "Bayar" membuka lembar QRIS berisi teks placeholder "Kode QRIS dari Midtrans akan tampil di sini.", jumlah, dan tombol "Simulasikan berhasil". Tombol itu menandai semua pesanan di layar ini lunas.
- Bayar di kasir: pilihan "Tunai" atau "Kartu debit atau kredit". Tidak ada kolom data kartu di aplikasi.
  - Meja: "Pelayan akan datang ke meja Anda." dan tombol "Panggil pelayan". Tombol nonaktif jika pelayan sudah dipanggil dengan cara bayar yang sama. Setelah dipanggil, teks "Pelayan sudah dipanggil." muncul.
  - Bawa pulang: "Tunjukkan kode TA-001 di kasir." Tidak ada tombol.
- Panel bawah: "Total bayar" dengan tombol untuk membuka rincian item yang belum lunas. Di sebelah kanan ada tombol "Bayar" (online) atau "Panggil pelayan" (kasir, meja). Bawa pulang dengan kasir tidak punya tombol.

### 6.2 Dapur

- Judul "Dapur". Tiga kolom: "Pesanan baru (n)", "Sedang dimasak (n)", dan "Siap diantar (n)". Dari 701px tiga kolom, di bawahnya satu kolom. Kolom kosong menampilkan "Tidak ada pesanan."
- Tombol per tiket:
  - Pesanan baru: "Mulai masak" (ke Dimasak).
  - Sedang dimasak: "Tandai siap" (ke Siap).
  - Siap diantar: tanpa tombol. Pesanan diantar oleh pelayan dan hilang dari layar dapur.
- Tiket berisi: asal ("Meja 2", atau "Bawa pulang, {nama pemesan}"), nomor pesanan, label status, daftar item (jumlah dan nama), catatan item (miring, di bawah item), dan catatan pesanan (kotak kuning muda, "Catatan: ...").
- Ketersediaan menu: judul "Ketersediaan menu", kolom cari "Cari nama menu", lalu filter tab bertingkat. Daftar kotak centang: tercentang berarti tersedia. Setiap baris menampilkan label "Tersedia" atau "Habis". Perubahan langsung berlaku di menu pelanggan.
- Antrean pesanan belum punya pencarian (lihat bagian 11).

### 6.3 Pelayan

Judul "Pelayan". Tiga tab sebaris: **Tugas** (bawaan), **Meja**, dan **Menu**. Angka di tab Tugas adalah jumlah kartu tugas. Setiap tab punya baris cari dan tombol Filter.

**Tab Tugas**

Kartu tugas tampil berurutan:

1. **Panggilan meja.** Judul "Meja n" dan label panggilan: "Minta bantuan", "Minta bill", "Mau pesan lagi", "Bayar tunai", atau "Bayar kartu".
   - Panggilan bill dengan tagihan: rincian "n orang, belum bayar Rp…", tombol kuning "Terima pembayaran", dan tombol garis "Sudah ditangani".
   - Panggilan lain: hanya tombol kuning "Sudah ditangani".
2. **Pesanan siap diantar.** Satu kartu per pesanan: "#n: isi pesanan", label "Siap diantar", tombol kuning "Sudah diantar".
3. **Tagihan meja.** Meja yang semua pesanannya sudah diantar dan masih punya tagihan, kecuali panggilan bill. Rincian "Semua sudah diantar. Tanyakan bayar atau pesan lagi.", tombol kuning "Terima pembayaran".
4. **Bawa pulang belum lunas.** Judul "Bawa pulang, nama", "#n, belum bayar Rp…", tombol kuning "Terima pembayaran". Kartu ini muncul selama belum lunas, termasuk sebelum pesanan dimasak.

Tombol "Terima pembayaran" membuka konfirmasi "Pembayaran sudah diterima?" dengan nama dan jumlah. Menerima pembayaran tidak menghapus panggilan bantuan atau pesan lagi. Untuk panggilan bill, panggilan ikut dihapus.

Jika tidak ada tugas: "Tidak ada tugas sekarang. Panggilan meja, pesanan siap, dan tagihan akan muncul di sini."

Bagian **Pesanan (n)** selalu tampil di bawah kartu. Isinya pesanan baru dan sedang dimasak. Setiap baris berisi asal, isi, dan label status. Mengetuk baris membuka lembar "Pesanan #n" yang hanya bisa dilihat: asal, pemesan, status, tiap item (harga satuan, pemesan, catatan), catatan pesanan, total, dan status bayar. Setelah lembar ditutup, fokus kembali ke baris.

Filter Tugas: jenis tugas, jenis pesanan, dan status pesanan (hanya untuk bagian Pesanan). Pencarian mencocokkan nama pemesan, nama menu, nomor pesanan, dan nomor meja.

Jika tidak ada pesanan di dapur: "Tidak ada pesanan yang menunggu dapur."

**Tab Meja**

Denah petak per meja: 3 kolom di HP, 4 kolom dari 701px. Setiap petak berisi nomor meja, keadaan, titik kursi, dan penanda perhatian.

- Kosong: garis putus-putus, teks "Kosong".
- Terisi: garis penuh, teks "Terisi n/pax", titik kursi sejumlah pax. Titik penuh untuk HP yang sudah bergabung.
- Perlu perhatian: latar kuning muda dan satu penanda dengan ikon. Urutan prioritas: Panggilan, Antar, Tagih, Tanyakan.
  - Tagih: semua pesanan sudah diantar dan masih ada tagihan.
  - Tanyakan: semua pesanan sudah diantar dan tagihan nol.

Mengetuk petak membuka lembar "Meja n":

- Meja belum aktif: "Meja kosong. QR meja tidak bisa dipakai sampai meja diaktifkan." dan tombol "Aktifkan meja". Meja aktif langsung berisi 1 orang.
- Jumlah orang: tombol kurang dan tambah, rentang 1 sampai 8, tidak bisa lebih kecil dari jumlah tamu yang sudah bergabung. Di bawahnya daftar tamu, atau "Menunggu tamu".
- Panggilan: label panggilan dan tombol "Sudah ditangani".
- Pesanan: setiap pesanan dengan nomor, nama, dan isi. Pesanan Siap punya tombol "Sudah diantar". Status lain tampil sebagai label. Jika semua sudah diantar: "Semua sudah diantar. Tanyakan bayar atau pesan lagi."
- Tagihan: "Belum dibayar Rp…" atau "Sudah lunas.", dan tombol "Terima pembayaran" jika ada tagihan.
- Tutup meja: tombol nonaktif jika ada tagihan belum lunas atau pesanan belum diantar. Alasannya ditulis di bawah tombol, misalnya "Belum bisa ditutup: tagihan Rp… belum dibayar dan 2 pesanan belum diantar." Tutup meja meminta konfirmasi "Tutup meja n?". Setelah ditutup, jumlah orang, daftar tamu, panggilan, dan riwayat pesanan meja dihapus. QR meja berhenti berfungsi sampai diaktifkan lagi.

Tombol utama di lembar meja mengikuti keadaan: jika ada panggilan, "Sudah ditangani" (atau "Terima pembayaran" untuk panggilan bill dengan tagihan). Jika ada pesanan siap, "Sudah diantar". Selain itu "Terima pembayaran".

**Tab Menu**

Ketersediaan menu seperti dapur, dengan perbedaan: tombol Filter berisi lembar, label "Tersedia" tidak ditampilkan, dan baris atas menulis "Centang berarti tersedia." lalu "n menu habis." atau "Semua menu tersedia.".

### 6.4 Admin

Judul "Admin". Tiga bagian: **Laporan** (bawaan), **Menu**, dan **Akun**. Admin tidak punya tab Meja. QR meja diatur dari halaman Pelayan.

Navigasi:

- Dari 701px: menu samping di kiri dengan ikon dan teks, menempel saat digulir. Isi memakai sisa lebar.
- Dari 701px sampai 860px: menu samping menempel di 12px dari atas, karena header tidak menempel.
- Di bawah 701px: tab atas satu baris tanpa ikon.
- Item aktif memakai `aria-current="page"`.

**Laporan**

- Pilihan periode: Harian, Mingguan, Bulanan.
- Tiga angka: "Total pendapatan (data contoh)", "Transaksi", dan "Rata-rata per transaksi".
- Grafik "Pendapatan (ribuan rupiah)" dan daftar "Terlaris bulan ini" berisi jumlah porsi.
- Angka laporan tetap dan tidak berubah oleh pesanan di contoh. Daftar terlaris juga tetap saat periode diganti.

**Menu**

- Daftar: setiap baris berisi foto (atau ikon gambar bila belum ada), nama, harga, dan label "Habis" bila habis. Kolom cari "Cari menu", tombol Filter, dan tombol "Menu" untuk tambah.
- Mengetuk baris membuka lembar "Ubah menu". Tombol tambah membuka "Tambah menu".
- Isi lembar:
  - Pratinjau foto. Jika belum ada foto: "Belum ada foto. Contoh ini belum bisa mengunggah foto."
  - Nama menu (wajib). Saat mengubah, teks bantuan "Mengubah teks bahasa Indonesia." atau "This edits the English text." muncul di bawah kolom.
  - Deskripsi (boleh kosong), kotak teks dua baris.
  - Harga (Rp), wajib: angka bulat lebih dari 0, tanpa titik.
  - Kategori (wajib), sub kategori (wajib jika kategori punya sub, yaitu Makanan), jenis (wajib jika sub punya jenis, yaitu Ayam). Mengganti kategori mengosongkan sub dan jenis.
  - Ketersediaan: "Tersedia" atau "Habis".
  - Hapus menu (hanya saat mengubah). Meminta konfirmasi "Hapus menu ini?".
  - Tombol "Simpan perubahan" atau "Tambah menu" di bagian bawah lembar.
- Pesan galat: "Nama menu wajib diisi.", "Isi angka lebih dari 0, tanpa titik. Contoh: 22000.", "Pilih kategori.", "Pilih sub kategori.", "Pilih jenis.". Fokus pindah ke galat pertama.
- Setelah disimpan: lembar tutup dan pesan "{nama} disimpan." atau "{nama} dihapus." muncul. Batal membuang perubahan.
- Menu baru: teks yang sama dipakai di kedua bahasa. Menu baru belum punya foto. Di pelanggan, kotaknya kosong abu-abu.

**Akun**

- Daftar: nama, nama pengguna, peran, dan status ("Aktif" atau "Nonaktif" dengan garis putus-putus). Kolom cari "Cari nama" dan Filter (peran dan status). Tombol "Akun" untuk tambah.
- Lembar "Ubah akun" atau "Tambah akun":
  - Nama (wajib). Pesan: "Nama wajib diisi."
  - Nama pengguna (wajib). Pesan: "Nama pengguna wajib diisi." atau `Nama pengguna "x" sudah dipakai. Pilih yang lain.` Disimpan dengan huruf kecil.
  - Peran: Admin, Pelayan, atau Dapur (wajib).
  - Status: Aktif atau Nonaktif.
  - Atur ulang sandi (hanya saat mengubah). Meminta konfirmasi "Atur ulang sandi?" lalu menampilkan "Atur ulang sandi disimulasikan. Sandi tidak berubah.". Tidak ada sandi yang dibuat, dikirim, atau disimpan.
  - Saat menambah akun: "Contoh ini tidak meminta atau menyimpan kata sandi."
- Admin aktif terakhir: peran dan status dikunci. Alasan ditulis di lembar: "Ini satu-satunya admin aktif, jadi peran dan statusnya tidak bisa diubah. Aktifkan admin lain lebih dulu."
- Tidak ada fitur hapus akun di contoh.

## 7. Keadaan layar

| Keadaan | Perlakuan |
|---|---|
| Memuat | Kerangka empat kartu menu (`.kerangka`, `aria-busy`). Muncul sekitar 900 ms setelah nama dimasukkan. Tidak ada kerangka saat halaman pertama dibuka |
| Kosong | Satu kalimat yang menjelaskan langkah berikutnya. Keranjang: "Belum ada isi. Tambahkan dari menu." Dapur: "Tidak ada pesanan." Tugas: lihat bagian 6.3. Menu admin: "Belum ada menu. Tambahkan menu pertama." Lembar meja: "Belum ada pesanan." dan "Menunggu tamu" |
| Pencarian atau filter tanpa hasil | Pelanggan: "Menu tidak ditemukan. Coba kata lain atau pilih Semua." Pelayan dan admin: menyebut kata yang dicari dan menyarankan mengubah pencarian atau menghapus filter. Tanpa kata cari: "Tidak ada X pada filter ini. Hapus filter untuk melihat semua." Ketersediaan dapur: "Belum ada menu di kategori ini." |
| Menu habis | Tombol "Habis" nonaktif. Foto abu-abu. Keranjang: "Habis" pada item, peringatan "Ada menu yang baru saja habis.", tombol "Keluarkan", dan kirim nonaktif |
| Menu baru tanpa foto | Pelanggan: kotak abu-abu kosong. Admin: ikon gambar |
| Meja belum aktif | "Meja 7 belum aktif" dan petunjuk scan ulang |
| Meja penuh | Lembar tanpa kolom nama dan pesan untuk menghubungi pelayan. HP yang sudah bergabung melihat tombol nonaktif "Meja penuh, HP lain ditolak" dan pesan "Ada orang tambahan? Panggil pelayan untuk menambah jumlah orang." |
| Tagihan belum lunas atau pesanan belum diantar | Tutup meja nonaktif. Lembar meja menulis alasannya |
| Pesanan sudah lunas | "Sudah lunas. Terima kasih." |
| Pelayan sudah dipanggil | Teks "Pelayan sudah dipanggil." dan tombol panggil nonaktif. Lonceng berlabel "Dipanggil" |
| Galat isian | Teks galat di bawah isian dengan ikon. Fokus ke isian pertama yang salah |
| Aksi berhasil | Teks di area status, misalnya "Akun Ratih disimpan.". Fokus kembali ke pemicu |

## 8. Dua bahasa

- Bahasa awal Indonesia. Tombol di header bertuliskan "English", atau "Bahasa Indonesia" saat bahasa Inggris aktif. Di layar awal bawa pulang ada tombol "EN" atau "ID" di spanduk.
- Atribut `lang` di `.aks` mengikuti bahasa aktif.
- Teks di komponen memakai `t("id", "en")`. Data menu, kategori, sub kategori, jenis, peran, dan label periode laporan memakai tipe `Teks { id, en }` di `data.ts`.
- Pencarian menu hanya mencocokkan nama dalam bahasa aktif.
- Mengubah menu: nama dan deskripsi hanya diganti untuk bahasa aktif. Menu baru memakai teks yang sama untuk kedua bahasa.
- Teks yang belum diterjemahkan: "Menu" (tab pelayan dan admin), "Admin", "Filter", "QRIS", dan "item" pada "Subtotal (n item)" di bahasa Inggris tetap tertulis dalam bahasa Indonesia. Judul halaman (`metadata` di layout) hanya bahasa Indonesia.
- Untuk aplikasi sebenarnya: pindahkan teks ke berkas kamus per bahasa dan simpan nama serta deskripsi menu dalam dua kolom di database.

## 9. Aset foto

Semua foto dari Wikimedia Commons, dipotong dengan `object-fit: cover`. Ukuran unduhan lebar 960px belum bisa dipastikan dari kode. TODO: verify.

Atribusi wajib untuk lisensi CC BY dan CC BY-SA. Lisensi CC0 tidak mewajibkan atribusi, tetapi tabel tetap mencantumkannya.

| Berkas | Judul asli | Pembuat | Lisensi |
|---|---|---|---|
| `ayam-kremes.jpg` | [Ayam Goreng Kremes](https://commons.wikimedia.org/wiki/File:Ayam_Goreng_Kremes.jpg) | Happywu | CC0 |
| `ayam-bakar.jpg` | [Ayam bakar bumbu rujak](https://commons.wikimedia.org/wiki/File:Ayam_bakar_bumbu_rujak.jpg) | Gunawan Kartapranata | CC BY-SA 4.0 |
| `ayam-lalapan.jpg` | [Ayam Goreng Lalapan](https://commons.wikimedia.org/wiki/File:Ayam_Goreng_Lalapan.jpg) | Supardisahabu | CC BY-SA 4.0 |
| `tempe.jpg` | [Tempe Goreng](https://commons.wikimedia.org/wiki/File:Tempe_Goreng.jpg) | Fido Cahya | CC BY-SA 4.0 |
| `tahu.jpg` | [Tahu goreng crispy](https://commons.wikimedia.org/wiki/File:Tahu_goreng_crispy.jpg) | RXerself | CC BY-SA 4.0 |
| `sambal.jpg` | [Lalab platter and Sambal](https://commons.wikimedia.org/wiki/File:Lalab_platter_and_Sambal.jpg) | Gunawan Kartapranata | CC BY-SA 3.0 |
| `es-teh.jpg` | [Iced lychee tea and Es teh manis](https://commons.wikimedia.org/wiki/File:Iced_lychee_tea_and_Es_teh_manis_-_Bali_2025-09-25.jpg) | Andy Li | CC0 |
| `es-cendol.jpg` | [Es cendol dawet](https://commons.wikimedia.org/wiki/File:Es_cendol_dawet.jpg) | Who'sisthis | CC BY 4.0 |
| `pisang-goreng.jpg` | [Pisang Goreng](https://commons.wikimedia.org/wiki/File:Pisang_Goreng.jpg) | Supardisahabu | CC BY-SA 4.0 |
| `sop-ayam.jpg` | [Sop Ayam Klaten](https://commons.wikimedia.org/wiki/File:Sop_Ayam_Klaten.jpg) | Titah Sawantah | CC BY-SA 4.0 |
| `foto-resto.jpg` | [Warung Lesehan Tahta Makarim-6](https://commons.wikimedia.org/wiki/File:Warung_Lesehan_Tahta_Makarim-6.jpg) | Indonesiagood | CC BY 4.0 |

Foto menu ini hanya pengganti sementara. Ganti dengan foto masakan restoran sendiri bila sudah ada.

`foto-resto.jpg` memperlihatkan rumah makan lain beserta orang di dalamnya. Foto ini wajib diganti dengan foto restoran sendiri (nama berkas sama, orientasi lanskap) sebelum dipakai di aplikasi. Foto ini dipakai di header menu pelanggan dengan teks alternatif "Suasana ruang makan restoran".

## 10. Batas contoh

Contoh di `/contoh` hanya tampilan. Data tersimpan di memori dan kembali ke data awal saat halaman dimuat ulang. Selama halaman terbuka, semua peran memakai data yang sama: pesanan dari pelanggan muncul di dapur dan pelayan.

Belum dibuat:

- Login dan Supabase Auth. Pilihan peran di header bebas. Akun di tab Akun hanya data contoh dengan nama karangan dan tidak membatasi akses. Data awal: Sari Wulandari (Admin, aktif), Ratih (Pelayan, aktif), Budi (Dapur, aktif), Agus Pratama (Pelayan, nonaktif).
- Kata sandi. Contoh tidak menerima, menyimpan, atau menampilkan kata sandi. Atur ulang sandi hanya konfirmasi tiruan. Aplikasi sebenarnya memakai Supabase Auth, yang menyimpan sandi sebagai hash bersalt, bukan teks asli.
- Database, sinkronisasi antar perangkat, dan enkripsi data sensitif.
- QRIS Midtrans. Layar QRIS hanya teks placeholder dan tombol "Simulasikan berhasil".
- Notifikasi Midtrans lewat Nginx.
- Pembuatan QR code. Tombol "Simulasi scan" menggantikan scan. Kode bawa pulang TA-001 dan seterusnya hanya simulasi.
- Data kartu. Tidak ada kolom data kartu. Kartu diproses di mesin EDC di luar aplikasi.
- Alamat restoran masih contoh: "Jl. Contoh No. 1, Jakarta".
- Unggah atau ganti foto menu.
- Tombol kembali bawaan browser belum berpindah antar langkah pelanggan. Aplikasi sebenarnya perlu route per langkah.
- Batas jumlah tamu hanya simulasi di sisi klien. Di aplikasi sebenarnya, batas jumlah orang harus diperiksa di server. Keunikan nama pengguna dan aturan admin terakhir juga harus diperiksa di server.
- Laporan memakai angka tetap. Pesanan di contoh tidak mengubahnya.
- Simulasi lain: "Simulasikan HP lain bergabung" (menambah tamu dan satu item) dan "Simulasikan berhasil" (QRIS).

## 11. Keputusan dan pertanyaan terbuka

Belum diputuskan:

1. Pesanan bawa pulang masuk dapur sebelum atau sesudah dibayar? Di contoh, pesanan masuk dapur saat "Kirim ke dapur" ditekan, tanpa menunggu pembayaran. Tagihan bawa pulang juga muncul di tab Tugas sebelum pesanan siap.
2. Apakah satu tagihan meja bisa dibayar terpisah per orang? Contoh menggabungkannya: satu tagihan per meja. QRIS membayar semua pesanan meja.
3. Siapa yang memicu pembuatan QR bawa pulang (kasir, pelayan, atau pelanggan sendiri) dan kapan QR itu kedaluwarsa? Contoh memakai tombol simulasi dan tidak punya masa berlaku.
4. Antrean Dapur belum punya pencarian. `CLAUDE.md` meminta filter untuk dapur. Yang ada hanya cari dan filter di ketersediaan menu.
5. Nama dan deskripsi menu hanya diubah untuk bahasa yang sedang dipakai. Menu lama bisa punya dua teks berbeda. Belum ditentukan apakah admin wajib mengisi kedua bahasa.
6. Nama pengguna boleh berspasi? Kode hanya memotong spasi di awal dan akhir, lalu menyimpan huruf kecil. Spasi di tengah tidak ditolak.
7. Tombol kembali bawaan browser belum berpindah antar langkah pelanggan (lihat bagian 10).
8. Foto restoran harus diganti (`foto-resto.jpg`, lihat bagian 9).
9. Alamat masih contoh (`ALAMAT` di `src/app/contoh/data.ts`).
Ditemukan saat membaca kode (belum diuji):

10. Dugaan: pelanggan di layar Pesanan saat meja ditutup lalu dibuka lagi bisa mengirim pesanan tanpa tercatat sebagai tamu. Dari kode: menutup meja mengosongkan daftar tamu, tetapi nama dan keranjang pelanggan tetap ada di state komponen. Setelah meja aktif lagi, layar Pesanan tidak menampilkan lembar "Selamat datang", dan "Kirim ke dapur" tidak memeriksa daftar tamu. Pesanan tetap masuk ke daftar pesanan meja, tetapi nama pemesan tidak ada di kursi.
11. Nama tamu yang sama bisa masuk dua kali ke satu meja. Fungsi tambah tamu tidak memeriksa nama yang sudah ada.
12. Meja dengan panggilan "Minta bantuan" atau "Mau pesan lagi" dan tagihan yang sudah lengkap diantar bisa tampil dua kartu di tab Tugas: satu kartu panggilan dan satu kartu tagihan.
13. Bawa pulang dengan "Bayar di kasir" tidak punya tombol untuk memberi tahu kasir. Yang ada hanya teks kode. Apakah perlu tombol atau cukup kode?
