# BEDA: file baru, berisi bagian yang di praktikum diulang di tiap skrip.
import sys
from pathlib import Path
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import IsolationForest, HistGradientBoostingClassifier

# BEDA: semua keluaran di fraud/keluaran/, tidak bergantung pada folder kerja
KELUARAN = Path(__file__).resolve().parent / "keluaran"
CSV = KELUARAN / "transaksi_fraud.csv"

# BEDA: fitur restoran
METODE = ["kartu", "qris", "tunai"]
FITUR = ["metode", "jam", "jumlah", "transaksi_1_jam", "transaksi_24_jam", "percobaan_gagal",
         "rasio_rata_rata", "durasi_menit", "porsi"]

# BEDA: aturan restoran, diberi nama agar bisa ditampilkan sebagai alasan
ATURAN = {
    "nominal lebih dari 3x rata-rata": lambda d: d.rasio_rata_rata > 3,
    "4 transaksi atau lebih dalam 1 jam": lambda d: d.transaksi_1_jam >= 4,
    "pembayaran gagal 3x atau lebih": lambda d: d.percobaan_gagal >= 3,
    "di luar jam 10.00-22.00": lambda d: (d.jam < 10) | (d.jam >= 22),
}

# BEDA: praktikum: (amount_vs_avg>5 & new_beneficiary) | txn_count_1h>=4 | (failed_login>=3 & new_device)
def rule(d): return np.logical_or.reduce([aturan(d) for aturan in ATURAN.values()])

def siapkan_fitur(df):
    X = df[FITUR].copy()
    # BEDA: kategori dikunci agar kolom dummy tetap lengkap walau data restoran tidak memuat semua metode
    X["metode"] = pd.Categorical(X["metode"], categories=METODE)
    return pd.get_dummies(X, columns=["metode"]).astype(float)

def bagi_data():
    # BEDA: pesan jelas bila dataset belum dibuat
    if not CSV.is_file():
        sys.exit(f"Data sintetis belum ada: {CSV}\nJalankan dulu: python fraud/01_generate_dataset.py")
    df = pd.read_csv(CSV)
    X = siapkan_fitur(df); y = df.is_fraud.values
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=.3, stratify=y, random_state=42)
    return df, Xtr, Xte, ytr, yte

def latih(Xtr, ytr):
    # Isolation forest (unsupervised, tanpa label) dan GBM (supervised)
    iso = IsolationForest(n_estimators=200, contamination="auto", random_state=42, n_jobs=-1).fit(Xtr)
    gbm = HistGradientBoostingClassifier(max_iter=200, learning_rate=.1, class_weight="balanced", random_state=42).fit(Xtr, ytr)
    return iso, gbm
