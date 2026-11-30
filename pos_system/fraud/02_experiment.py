import numpy as np, json
from sklearn.metrics import average_precision_score, precision_recall_curve, confusion_matrix, roc_auc_score
from umum import KELUARAN, bagi_data, latih, rule  # BEDA: baca data, split, aturan, dan model ada di umum.py
df, Xtr, Xte, ytr, yte = bagi_data()   # split 70/30 stratified
res = {}
# 1. Rule-based
# BEDA: aturan restoran, lihat ATURAN di umum.py
r = rule(Xte).astype(int)
tn,fp,fn,tp = confusion_matrix(yte,r).ravel(); res["rule"]=dict(tp=int(tp),fp=int(fp),fn=int(fn),tn=int(tn),prec=tp/(tp+fp),rec=tp/(tp+fn))
# 2. Isolation forest (unsupervised, fit on train without labels)
# BEDA: GBM dilatih di sini bersama Isolation Forest, parameternya sama dengan praktikum
iso, gbm = latih(Xtr, ytr)
s_iso = -iso.score_samples(Xte)
res["iso_prauc"]=average_precision_score(yte,s_iso); res["iso_roc"]=roc_auc_score(yte,s_iso)
# 3. Supervised GBM
s_gbm = gbm.predict_proba(Xte)[:,1]
res["gbm_prauc"]=average_precision_score(yte,s_gbm); res["gbm_roc"]=roc_auc_score(yte,s_gbm)
# BEDA: hanya judul komentar yang dirapikan, bobot 0,5/0,2/0,3 sama
# 4. Hybrid: blend rank score
from scipy.stats import rankdata
hyb = 0.5*rankdata(s_gbm)/len(s_gbm) + 0.2*rankdata(s_iso)/len(s_iso) + 0.3*r
res["hyb_prauc"]=average_precision_score(yte,hyb)
res["base_rate"]=float(yte.mean()); res["n_test"]=int(len(yte)); res["n_fraud_test"]=int(yte.sum())
# Threshold by cost matrix (Rp): FN = avg fraud amount lost; FP = investigation cost Rp 25.000 + friction
avg_fraud = float(df.loc[df.is_fraud==1,"jumlah"].mean()); res["avg_fraud_amount"]=avg_fraud  # BEDA: kolom jumlah
C_FP = 25_000.0
C_FN = avg_fraud
def cost(score,thr):
    p = score>=thr; tp=((p)&(yte==1)).sum(); fp=((p)&(yte==0)).sum(); fn=((~p)&(yte==1)).sum()
    return fp*C_FP + fn*C_FN, tp, fp, fn
thrs = np.unique(np.quantile(s_gbm, np.linspace(.90,.9999,400)))
costs = [cost(s_gbm,t) for t in thrs]
i = int(np.argmin([c[0] for c in costs])); best=costs[i]
res["best_thr"]=float(thrs[i]); res["best_cost"]=best[0]; res["best_tp"]=int(best[1]); res["best_fp"]=int(best[2]); res["best_fn"]=int(best[3])
# default 0.5
d=cost(s_gbm,0.5); res["def_cost"]=d[0]; res["def_tp"]=int(d[1]); res["def_fp"]=int(d[2]); res["def_fn"]=int(d[3])
# no model: all fraud passes
res["nomodel_cost"]=float(yte.sum()*C_FN)
# flag rate at best
res["best_flag_rate"]=float((s_gbm>=thrs[i]).mean())
# sensitivity: investigation cost 100k
for cfp in (10_000, 25_000, 100_000, 250_000):
    cs=[(( (s_gbm>=t)&(yte==0)).sum()*cfp + ((s_gbm<t)&(yte==1)).sum()*C_FN, t) for t in thrs]
    m=min(cs); res[f"sens_{cfp}"]=dict(cost=float(m[0]), thr=float(m[1]), flagged=int((s_gbm>=m[1]).sum()))
# feature importance via permutation (quick)
from sklearn.inspection import permutation_importance
# BEDA: data uji hanya 15.000 baris, jadi sampel dibatasi sebanyak data uji
sub = np.random.default_rng(0).choice(len(Xte), min(20000, len(Xte)), replace=False)
pi = permutation_importance(gbm, Xte.iloc[sub], yte[sub], scoring="average_precision", n_repeats=3, random_state=0, n_jobs=-1)
# BEDA: nama kolom diambil dari Xte karena X dibuat di umum.py
res["imp"]=dict(sorted(zip(Xte.columns, pi.importances_mean.round(4).tolist()), key=lambda kv:-kv[1])[:6])
# PR points for chart: precision at recall 0.8
for name,s in (("gbm",s_gbm),("iso",s_iso),("hyb",hyb)):
    p,rc,_ = precision_recall_curve(yte,s); res[f"{name}_prec_at_rec80"]=float(p[rc>=.8].max())
print(json.dumps(res,indent=1,default=float))
HASIL = KELUARAN / "hasil.json"  # BEDA: disimpan di fraud/keluaran/
# BEDA: lokasi hasil.json di fraud/keluaran/
json.dump(res,open(HASIL,"w"),default=float,indent=1)

# ---- tambahan: hybrid, kapasitas review, latency ----
import time
thr = res["best_thr"]
iso_cut = np.quantile(s_iso, 1-0.001)
hyb_flag = (s_gbm>=thr) | (s_iso>=iso_cut)
tp=int((hyb_flag&(yte==1)).sum()); fp=int((hyb_flag&(yte==0)).sum()); fn=int((~hyb_flag&(yte==1)).sum())
res["hybrid2"]=dict(tp=tp,fp=fp,fn=fn,cost=fp*C_FP+fn*C_FN)
K=300
for name,s in (("iso",s_iso),("gbm",s_gbm)):
    top=np.argsort(-s)[:K]; res[f"{name}_top{K}_tp"]=int(yte[top].sum())
res["rule_flagged"]=int(r.sum())
# latency satu transaksi
row = Xte.iloc[[0]]
t=time.perf_counter()
for _ in range(200): gbm.predict_proba(row)
res["lat_gbm_ms"]=(time.perf_counter()-t)/200*1000
t=time.perf_counter()
for _ in range(200): iso.score_samples(row)
res["lat_iso_ms"]=(time.perf_counter()-t)/200*1000
print(json.dumps({k:res[k] for k in ["hybrid2",f"iso_top{K}_tp",f"gbm_top{K}_tp","rule_flagged","lat_gbm_ms","lat_iso_ms"]},indent=1,default=float))
json.dump(res,open(HASIL,"w"),default=float,indent=1)
