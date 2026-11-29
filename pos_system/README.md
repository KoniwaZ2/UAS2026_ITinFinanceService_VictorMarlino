# Ayam Kremes Sedap - POS

Hanya butuh Node.js 22.18 atau lebih baru. Database (SQLite) sudah bawaan Node.
Semua perintah dijalankan dari folder `pos_system/`.

## Pasang Node.js (sekali saja)

macOS:

```bash
brew install node
```

Windows (PowerShell), lalu tutup dan buka lagi:

```powershell
winget install -e --id OpenJS.NodeJS.LTS
```

## Pasang aplikasi (sekali saja)

```bash
npm install
npm run setup
```

`npm run setup` menampilkan sandi admin satu kali. Catat.

## Jalankan

```bash
npm run build
npm run start
```

Buka `http://localhost:3000`. Staf masuk di `http://localhost:3000/login`.
Dari HP di jaringan yang sama: `http://<IP-LAPTOP>:3000`.

## Mode pengembangan

```bash
npm run dev
```

## Uji otomatis

```bash
npm test
```

## Hapus semua data dan pasang ulang

```bash
npm run setup -- --ulang
```

## Lihat hash sandi akun

```bash
npm run lihat-hash
```

Menampilkan nama pengguna, peran, dan hash sandi (kolom `akun.sandi_hash`) tiap staf.
