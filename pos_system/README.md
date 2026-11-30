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

UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Pasal 35 dan Pasal 39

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

### Yang berbeda dari praktikum

Di kode, tiap perbedaan ditandai komentar `# BEDA:`.

| Bagian                          | Praktikum                                       | Versi restoran                            |
| ------------------------------- | ----------------------------------------------- | ----------------------------------------- |
| Jumlah data                     | 200.000 baris, fraud 0,5%                       | 50.000 baris, fraud 1%                    |
| Kanal                           | QRIS, Transfer, E-Wallet, Kartu                 | qris, tunai, kartu                        |
| Nominal tengah (normal / fraud) | Rp60 rb / Rp540 rb                              | Rp90 rb / Rp400 rb                        |
| Jam fraud                       | lebih sering dini hari                          | lebih sering di luar 10.00-22.00          |
| Fitur dibuang                   | umur akun, perangkat baru, penerima baru, jarak | -                                         |
| Fitur pengganti                 | login gagal                                     | pembayaran gagal atau kedaluwarsa         |
| Fitur baru                      | -                                               | durasi meja sampai lunas, jumlah porsi    |
| Rasio nominal                   | terhadap rata-rata pelanggan                    | terhadap rata-rata semua transaksi        |
| Aturan nominal                  | lebih dari 5x rata-rata dan penerima baru       | lebih dari 3x rata-rata                   |
| Aturan gagal                    | login gagal 3x dan perangkat baru               | pembayaran gagal 3x                       |
| Aturan jam                      | tidak ada                                       | di luar jam 10.00-22.00                   |
| Permutation importance          | 20.000 baris uji                                | semua 15.000 baris uji                    |
| Grafik                          | titik aturan angka tetap, sumbu Y dipotong      | dihitung dari data, tidak dipotong        |
| Susunan berkas                  | 3 skrip                                         | tambah `umum.py` dan `04_cek_restoran.py` |
| Transaksi nyata                 | tidak ada                                       | dari database restoran                    |

Yang sama: rule engine, Isolation Forest 200 pohon, Gradient Boosting, skor hybrid 0,5 + 0,2 + 0,3, split 70/30, seed 42, 25% fraud samar, aturan 4 transaksi per jam, biaya alert palsu Rp25.000.
