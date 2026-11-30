# BEDA: skrip baru, memeriksa transaksi lunas di database restoran dengan model dari data sintetis.
import json, os, sqlite3, sys
from contextlib import closing
from pathlib import Path
import numpy as np, pandas as pd
from umum import ATURAN, FITUR, KELUARAN, bagi_data, latih, rule, siapkan_fitur

DB = Path(os.environ.get("DB_BERKAS") or Path(__file__).resolve().parent.parent / "data" / "ayam-kremes.db")

# Skema: db/skema.sql. Meja dine-in dikelompokkan per nomor meja, take away per sesi.
KUERI = """
select b.id as pembayaran_id, b.metode, b.jumlah, b.lunas_pada, s.dibuka_pada,
  case when s.jenis = 'dine_in' then 'meja ' || s.meja_no else s.id end as kunci,
  case when s.jenis = 'dine_in' then 'meja ' || s.meja_no else 'bawa pulang' end as tempat,
  (select count(*) from pembayaran g
    where g.sesi_id = b.sesi_id and g.status in ('gagal', 'kedaluwarsa')) as percobaan_gagal,
  (select coalesce(sum(i.jumlah), 0) from pesanan p join item_pesanan i on i.pesanan_id = p.id
    where p.pembayaran_id = b.id) as porsi
from pembayaran b
join sesi s on s.id = b.sesi_id
where b.status = 'lunas'
order by b.lunas_pada
"""

def baca_restoran():
    if not DB.is_file():
        sys.exit(f"Database tidak ditemukan: {DB}\nJalankan dulu: npm run setup, atau isi DB_BERKAS.")
    try:
        with closing(sqlite3.connect(f"{DB.resolve().as_uri()}?mode=ro", uri=True)) as db:
            return pd.read_sql_query(KUERI, db)
    except (sqlite3.Error, pd.errors.DatabaseError) as galat:
        sys.exit(f"Database tidak bisa dibaca: {DB}\n{galat}")

df = baca_restoran()
if df.empty:
    print(f"Belum ada pembayaran lunas di {DB}. Tidak ada yang diperiksa.")
    sys.exit()

# Fitur yang sama dengan data sintetis
waktu = pd.to_datetime(df.lunas_pada, utc=True, format="ISO8601")
wib = waktu + pd.Timedelta(hours=7)
df["waktu_wib"] = wib.dt.strftime("%Y-%m-%d %H:%M")
df["jam"] = wib.dt.hour
df["rasio_rata_rata"] = (df.jumlah / df.jumlah.mean()).round(2)
df["durasi_menit"] = ((waktu - pd.to_datetime(df.dibuka_pada, utc=True, format="ISO8601")).dt.total_seconds() / 60).round()
df["transaksi_1_jam"] = 0
df["transaksi_24_jam"] = 0
for _, kelompok in df.groupby("kunci"):
    t = waktu[kelompok.index].values   # sudah urut waktu dari kueri
    for kolom, lama in (("transaksi_1_jam", 1), ("transaksi_24_jam", 24)):
        awal = np.searchsorted(t, t - np.timedelta64(lama, "h"), side="left")
        df.loc[kelompok.index, kolom] = np.searchsorted(t, t, side="right") - awal

# Latih dengan data sintetis, sama seperti 02_experiment.py
_, Xtr, Xte, ytr, yte = bagi_data()
HASIL = KELUARAN / "hasil.json"
if not HASIL.is_file():
    sys.exit(f"Threshold belum ada: {HASIL}\nJalankan dulu: python fraud/02_experiment.py")
thr = json.loads(HASIL.read_text())["best_thr"]
iso, gbm = latih(Xtr, ytr)
acuan_gbm = gbm.predict_proba(Xte)[:, 1]
acuan_iso = -iso.score_samples(Xte)

# Tiga lapis: aturan, Isolation Forest, GBM
X = siapkan_fitur(df)
r = rule(X).astype(int)
s_gbm = gbm.predict_proba(X)[:, 1]
s_iso = -iso.score_samples(X)

# Peringkat dihitung terhadap sebaran skor data sintetis, bukan antar transaksi restoran
def peringkat(skor, acuan):
    urut = np.sort(acuan)
    return (np.searchsorted(urut, skor, side="left") + np.searchsorted(urut, skor, side="right")) / 2 / len(urut)

df["skor_gbm"] = s_gbm.round(3)
df["skor_iso"] = s_iso.round(3)
df["skor_hybrid"] = (0.5 * peringkat(s_gbm, acuan_gbm) + 0.2 * peringkat(s_iso, acuan_iso) + 0.3 * r).round(3)

# Mencurigakan bila kena salah satu aturan, skor GBM melewati threshold biaya,
# atau skor Isolation Forest setara 0,1% teratas data sintetis
kena = {nama: np.asarray(aturan(X)) for nama, aturan in ATURAN.items()}
kena["skor GBM melewati threshold"] = s_gbm >= thr
kena["anomali menurut Isolation Forest"] = s_iso >= np.quantile(acuan_iso, 1 - 0.001)
df["alasan"] = ["; ".join(nama for nama, tanda in kena.items() if tanda[i]) for i in range(len(df))]

curiga = df[df.alasan != ""].sort_values("skor_hybrid", ascending=False)
KOLOM = ["pembayaran_id", "waktu_wib", "tempat", *FITUR, "skor_gbm", "skor_iso", "skor_hybrid", "alasan"]
BERKAS = KELUARAN / "restoran_mencurigakan.csv"
curiga[KOLOM].to_csv(BERKAS, index=False)

print(f"{len(df)} pembayaran lunas diperiksa, {len(curiga)} mencurigakan.")
if len(curiga):
    print(curiga[["waktu_wib", "tempat", "metode", "jumlah", "skor_hybrid", "alasan"]].to_string(index=False))
print(f"Disimpan ke {BERKAS}")
