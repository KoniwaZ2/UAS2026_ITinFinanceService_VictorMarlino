# Ayam Kremes Sedap - POS

Ini versi offline, payment gateway tidak aktif. Semua transaksi dicatat di database lokal (SQLite). Versi online silahkan lihat di https://uas2026-itinfinanceservice-victormarlino.vercel.app (pelanggan) dan https://uas2026-itinfinanceservice-victormarlino.vercel.app/login (staf termasuk admin).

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

## Deteksi fraud (Python)

Butuh Python 3. Buat venv sekali saja, lalu aktifkan.

macOS:

```bash
python3 -m venv fraud/.venv
source fraud/.venv/bin/activate
```

Windows (PowerShell):

```powershell
python -m venv fraud\.venv
fraud\.venv\Scripts\Activate.ps1
```

Pasang paket, lalu jalankan berurutan:

```bash
pip install -r requirement.txt
python fraud/01_generate_dataset.py
python fraud/02_experiment.py
python fraud/03_charts.py
python fraud/04_cek_restoran.py
```

Hasil ada di `fraud/keluaran/`.
