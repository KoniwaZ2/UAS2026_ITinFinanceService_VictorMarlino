# Ayam Kremes Sedap - POS

## Menjalankan aplikasi

Butuh Node.js 22 atau lebih baru, npm, dan proyek Supabase.

1. Pasang dependensi:

   ```bash
   npm install
   ```

2. Buat file `.env.local`:

   ```bash
   DATABASE_URL=
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   ```

   Siapkan Supabase (sekali saja):

   - Jalankan berkas di `supabase/migrations/` secara berurutan lewat SQL Editor.
   - Di Authentication, matikan pendaftaran mandiri dan anonim.
   - Tambah user `admin@staf.ayamkremes.local` (centang Auto Confirm User), lalu jalankan:

     ```sql
     insert into public.staf (id, nama, pengguna, peran)
     select id, 'Nama Admin', 'admin', 'admin' from auth.users
     where email = 'admin@staf.ayamkremes.local';
     ```

3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

4. Buka <http://localhost:3000>. Staf masuk di `/login` dengan nama pengguna (misalnya `admin`).

Untuk produksi:

```bash
npm run build
npm run start
```
