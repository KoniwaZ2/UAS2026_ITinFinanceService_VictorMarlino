# BEDA: data transaksi restoran (praktikum: transaksi umum Pertemuan 8)
"""Dataset transaksi restoran sintetis untuk deteksi fraud. Seed tetap -> hasil reproducible."""
import numpy as np, pandas as pd
from umum import CSV, KELUARAN  # BEDA: lokasi file diatur di umum.py
rng = np.random.default_rng(42)
N = 50_000          # BEDA: praktikum 200_000
FRAUD_RATE = 0.01   # BEDA: praktikum 0.005

is_fraud = rng.random(N) < FRAUD_RATE
# BEDA: kanal transaksi diganti metode bayar restoran
metode = rng.choice(["qris", "tunai", "kartu"], N, p=[.45, .35, .20])
# BEDA: jam buka 10.00-22.00, fraud lebih sering di luar jam itu
p_normal = np.r_[np.full(10, .0005), np.full(12, .0825), np.full(2, .0025)]
p_fraud = np.r_[np.full(10, .03), np.full(12, .033), np.full(2, .15)]
jam = np.where(is_fraud, rng.choice(np.arange(24), N, p=p_fraud / p_fraud.sum()),
               rng.choice(np.arange(24), N, p=p_normal / p_normal.sum()))
# BEDA: nominal disesuaikan dengan tagihan restoran
amount_normal = rng.lognormal(11.4, .6, N)            # median ~ Rp90 rb
amount_fraud = rng.lognormal(12.9, .6, N)             # median ~ Rp400 rb
jumlah = np.where(is_fraud, amount_fraud, amount_normal).round(-2)
# BEDA: hitungan termasuk transaksi itu sendiri, jadi minimal 1
txn_1h = 1 + np.where(is_fraud, rng.poisson(2.5, N), rng.poisson(.2, N))
txn_24h = txn_1h + np.where(is_fraud, rng.poisson(4, N), rng.poisson(2, N))
# BEDA: login gagal diganti pembayaran gagal atau kedaluwarsa
gagal = np.where(is_fraud, rng.poisson(1.6, N), rng.poisson(.08, N))
# BEDA: umur akun, perangkat baru, penerima baru, dan jarak diganti durasi meja dan porsi
durasi = np.where(is_fraud, rng.gamma(4, 30, N), rng.gamma(4, 12, N))   # rata-rata ~120 vs ~48 menit

# fraud "samar": 25% fraud mirip transaksi normal (agar tidak trivial)
# BEDA: praktikum juga menyamarkan perangkat, umur akun, dan jarak
stealth = is_fraud & (rng.random(N) < .25)
jumlah[stealth] = amount_normal[stealth].round(-2); gagal[stealth] = 0
durasi[stealth] = rng.gamma(4, 12, stealth.sum())     # BEDA
porsi = 1 + rng.poisson(jumlah / 25_000)              # BEDA: porsi mengikuti nominal
rasio = jumlah / jumlah.mean()                        # BEDA: dibanding rata-rata semua transaksi, bukan per pelanggan

# BEDA: nama kolom bahasa Indonesia
df = pd.DataFrame(dict(trx_id=np.arange(1, N+1), metode=metode, jam=jam, jumlah=jumlah.astype(int),
    transaksi_1_jam=txn_1h, transaksi_24_jam=txn_24h, percobaan_gagal=gagal, rasio_rata_rata=rasio.round(2),
    durasi_menit=durasi.round().clip(1).astype(int), porsi=porsi, is_fraud=is_fraud.astype(int)))
KELUARAN.mkdir(exist_ok=True)  # BEDA
df.to_csv(CSV, index=False)
print(df.shape, "fraud rate:", df.is_fraud.mean().round(4), "fraud count:", df.is_fraud.sum())
