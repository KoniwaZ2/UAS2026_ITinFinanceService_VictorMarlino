# Ayam Kremes Sedap - POS

## Menjalankan aplikasi

Butuh Node.js 20.9.0 atau lebih baru dan npm.

1. Pasang dependensi:

   ```bash
   npm install
   ```

2. Buat file `.env.local`, lalu isi alamat database:

   ```bash
   DATABASE_URL=ISI_DENGAN_URL_DATABASE_ANDA
   ```

3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

4. Buka <http://localhost:3000>.

Untuk produksi:

```bash
npm run build
npm run start
```
