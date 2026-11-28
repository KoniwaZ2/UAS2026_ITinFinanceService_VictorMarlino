# Ayam Kremes Sedap - POS

Panduan menjalankan aplikasi. Desain tampilan ada di [DESIGN.md](DESIGN.md), daftar dependensi di [requirement.txt](requirement.txt).

## Prasyarat

- Node.js 22 atau lebih baru. `@supabase/supabase-js` 2.119.2 mensyaratkan `>=22.0.0` (field `engines`).
- npm. Repo memakai `package-lock.json` (lockfileVersion 3, npm 7 atau lebih baru).
- Proyek Supabase dengan PostgreSQL 15 atau lebih baru (lihat header `20261128000001_skema_awal.sql`).
- Akun Midtrans (sandbox cukup) untuk QRIS. Tanpa Server Key, QRIS nonaktif dan pembayaran hanya di kasir.

## Instalasi

```bash
npm install
```

## Variabel lingkungan

Buat berkas `.env.local` di folder `pos_system/`. Berkas ini diabaikan Git (`.env*` di `.gitignore`). Jangan commit nilainya.

| Nama | Dipakai di | Keterangan |
|---|---|---|
| `DATABASE_URL` | `src/lib/db.ts`, `scripts/check-db.mjs` | String koneksi PostgreSQL dari Supabase. Wajib. Koneksi memakai SSL. |
| `NEXT_PUBLIC_SUPABASE_URL` | `src/lib/supabaseEnv.ts` | URL proyek Supabase. Wajib. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `src/lib/supabaseEnv.ts` | Kunci anon (publishable). Wajib. |
| `SUPABASE_SERVICE_ROLE_KEY` | `src/lib/supabaseAdmin.ts` | Kunci service role, hanya di server. Wajib untuk membuat dan mengubah akun staf di `/admin/akun` serta mengunggah foto menu di `/admin/menu`. |
| `MIDTRANS_SERVER_KEY` | `src/lib/midtrans.ts` | Server Key Midtrans. Kosong berarti QRIS nonaktif. |
| `MIDTRANS_IS_PRODUCTION` | `src/lib/midtrans.ts` | `true` memakai `api.midtrans.com`. Nilai lain memakai sandbox. |

Contoh (ganti dengan nilai asli):

```bash
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
MIDTRANS_SERVER_KEY=YOUR_MIDTRANS_SERVER_KEY
MIDTRANS_IS_PRODUCTION=false
```

## Siapkan Supabase (sekali saja)

1. Buat proyek Supabase. Catat URL, anon key, service role key, dan string koneksi PostgreSQL.
2. Jalankan berkas di `supabase/migrations/` lewat SQL Editor, berurutan:
   1. `20261128000001_skema_awal.sql`: tabel, view `v_pesanan` dan `v_pesanan_dapur`, fungsi dan trigger, RLS aktif, hak akses `anon` dan `authenticated` dicabut.
   2. `20261128000002_data_awal.sql`: 8 meja (nomor 1 sampai 8) dan menu awal.
   3. `20261128000003_kode_menu.sql`: mengganti kode menu menjadi `MKN-001`, `MNM-001`, `DST-001`. Jalankan setelah berkas 2.
   4. `20261128000004_foto_menu.sql`: bucket publik `foto-menu` di Supabase Storage untuk foto menu. Aman dijalankan ulang.
3. Di Authentication, nonaktifkan pendaftaran mandiri dan anonim. `TODO: verify`: pengaturan ini ada di dashboard Supabase dan tidak bisa dibaca dari kode.
4. Buat admin pertama:
   1. Di Authentication > Users, tambah user dengan email `admin@staf.ayamkremes.local`. Centang Auto Confirm User (`TODO: verify` label di dashboard).
   2. Di SQL Editor, jalankan:

      ```sql
      insert into public.staf (id, nama, pengguna, peran)
      select id, 'Nama Admin', 'admin', 'admin' from auth.users
      where email = 'admin@staf.ayamkremes.local';
      ```

   Nama pengguna `admin` dipakai untuk masuk. Email staf selalu `<pengguna>@staf.ayamkremes.local` (`src/lib/akun.ts`). Akun staf berikutnya dibuat dari `/admin/akun`.

## Menjalankan server pengembangan

```bash
npm run dev
```

Buka `http://localhost:3000`. Staf masuk di `/login` dengan nama pengguna (misalnya `admin`) dan sandi. Setelah masuk, admin diarahkan ke `/admin`, lalu ke `/admin/menu`.

`next dev` mendengarkan semua antarmuka jaringan secara default (`0.0.0.0`), jadi perangkat lain di jaringan yang sama juga bisa mengakses.

## Akses dari HP di jaringan yang sama

1. Pastikan laptop dan HP terhubung ke jaringan yang sama.
2. Jalankan `npm run dev` di laptop.
3. Cari alamat IPv4 lokal laptop (bukan `127.0.0.1`).
4. Di HP, buka `http://<IP-LAPTOP>:3000`.

`next.config.ts` membaca alamat IPv4 lokal saat konfigurasi dimuat dan memasukkannya ke `allowedDevOrigins`. Jika IP laptop berubah, hentikan `npm run dev` lalu jalankan lagi.

## Cetak QR meja

QR meja berisi alamat `<alamat halaman>/meja/<kode_qr>`. Alamat itu diambil dari alamat tempat halaman dibuka, jadi halaman harus dibuka lewat IP jaringan atau domain.

1. Masuk sebagai admin.
2. Buka `http://<IP-LAPTOP>:3000/admin/qr` (atau domain produksi). Jangan buka lewat `localhost`. Halaman akan menampilkan peringatan, dan QR yang dicetak tidak bisa dibuka dari HP.
3. Cari nomor meja bila perlu, lalu klik **Cetak**. Tombol ini memanggil `window.print()`. Gaya cetak memakai A4 potret dengan dua kartu per baris.
4. Meja yang belum diaktifkan tidak bisa dipakai. Pelayan mengaktifkan meja dari halaman pelayan (`/pelayan`, tab Meja, lalu **Aktifkan meja**).

## Notifikasi Midtrans

Isi **Payment Notification URL** di dashboard Midtrans dengan:

```
https://<domain>/api/midtrans/notifikasi
```

Endpoint ini menerima `POST`. Notifikasi dengan tanda tangan tidak sah ditolak (403). Jika `MIDTRANS_SERVER_KEY` kosong, endpoint membalas 503. Di localhost notifikasi tidak bisa masuk. Selama pembayaran menunggu, status QRIS juga diperiksa dari halaman pelanggan.

## Build dan produksi

```bash
npm run build
npm run start
```

`npm run start` juga mendengarkan `0.0.0.0` secara default. Untuk deploy ke Vercel, isi variabel yang sama di pengaturan proyek. `TODO: verify`: tidak ada konfigurasi Vercel di repo.

## Skrip lain

| Perintah | Fungsi |
|---|---|
| `npm run lint` | Menjalankan ESLint. |
| `node --env-file=.env.local scripts/check-db.mjs` | Tes koneksi ke `DATABASE_URL`. Menampilkan nama database dan user. |

## Masalah umum

| Pesan atau gejala | Penyebab dan langkah |
|---|---|
| `DATABASE_URL is not set` | `.env.local` belum berisi `DATABASE_URL`. Isi lalu jalankan ulang server. |
| `NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi` | Variabel Supabase belum lengkap. |
| `SUPABASE_SERVICE_ROLE_KEY belum diisi` | Muncul saat membuka atau mengubah akun di `/admin/akun`. |
| Login gagal padahal sandi benar | Baris `public.staf` belum ada, `id`-nya tidak sama dengan `auth.users`, atau `aktif` bernilai false. |
| Tidak bisa membuka halaman dari HP | Cek IP laptop, jaringan yang sama, dan firewall OS untuk port 3000. |
| Gambar menu tidak tampil | Kolom `foto` menu berisi path `/menu/...`, dan folder `public/menu` tidak ada di repo. Aplikasi menampilkan ikon gambar sebagai pengganti. |
| QRIS tidak muncul | `MIDTRANS_SERVER_KEY` kosong. |
