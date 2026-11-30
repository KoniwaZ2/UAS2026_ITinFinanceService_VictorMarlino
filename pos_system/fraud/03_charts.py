# BEDA: pandas dan scikit-learn untuk data dan model dipindah ke umum.py
import numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from sklearn.metrics import precision_recall_curve
from umum import KELUARAN, bagi_data, latih, rule  # BEDA: baca data, split, aturan, dan model ada di umum.py
NAVY,RED,BLUE,MUTED,TXT="#00376A","#E30513","#164E91","#6B7280","#22262B"
plt.rcParams.update({"font.family":"Carlito" if any("Carlito" in f.name for f in font_manager.fontManager.ttflist) else "DejaVu Sans","font.size":14,"axes.edgecolor":"#CFD4DB","axes.labelcolor":TXT,"xtick.color":TXT,"ytick.color":TXT})
# BEDA: data dan model tidak ditulis ulang, memakai fungsi di umum.py
df,Xtr,Xte,ytr,yte=bagi_data()
iso,gbm=latih(Xtr,ytr); s_iso=-iso.score_samples(Xte); s_gbm=gbm.predict_proba(Xte)[:,1]
# Chart 1: PR curves
# BEDA: kedua grafik disimpan di fraud/keluaran/
fig,ax=plt.subplots(figsize=(7.2,4.6),dpi=200)
for s,c,l in ((s_gbm,NAVY,"Gradient boosting (supervised)"),(s_iso,RED,"Isolation forest (unsupervised)")):
    p,r,_=precision_recall_curve(yte,s); ax.plot(r,p,color=c,lw=2.6,label=l)
# BEDA: titik rule engine dan base rate dihitung dari data, bukan angka tetap
flag=rule(Xte); tp=yte[flag].sum()
ax.scatter([tp/yte.sum()],[tp/flag.sum()],color=MUTED,s=90,zorder=5,marker="s",label="Rule engine (satu titik)")
ax.axhline(yte.mean(),color="#9FB3C8",ls="--",lw=1.4); ax.text(0.02,yte.mean()+0.03,f"Base rate fraud {yte.mean()*100:.2f}%".replace(".",","),color=MUTED,fontsize=12)
ax.set_xlabel("Recall (fraud yang tertangkap)"); ax.set_ylabel("Precision (alert yang benar)"); ax.set_xlim(0,1.01); ax.set_ylim(0,1.03)
for sp in ("top","right"): ax.spines[sp].set_visible(False)
ax.legend(frameon=False,loc="lower left",bbox_to_anchor=(0.0,0.12),fontsize=12); fig.tight_layout(); fig.savefig(KELUARAN/"chart_pr.png",transparent=False,facecolor="white"); plt.close()
# Chart 2: cost vs threshold
# BEDA: kolom jumlah (praktikum: amount)
avg=float(df.loc[df.is_fraud==1,"jumlah"].mean()); thr=np.linspace(0.02,0.995,300)
def cost(t,cfp): p=s_gbm>=t; return (((p)&(yte==0)).sum()*cfp+((~p)&(yte==1)).sum()*avg)/1e6
def fmt(v): return f"{v:.1f}".replace(".",",")
fig,ax=plt.subplots(figsize=(7.2,4.6),dpi=200)
cs=[cost(t,25000) for t in thr]; ax.plot(thr,cs,color=NAVY,lw=2.6)
# BEDA: posisi teks dan batas sumbu Y mengikuti nilai tertinggi kurva, tidak dipotong di Rp75 juta
atas=max(cs)
i=int(np.argmin(cs)); ax.scatter([thr[i]],[cs[i]],color=RED,s=110,zorder=5)
ax.annotate(f"Optimum: threshold {thr[i]:.2f}".replace(".",","),(thr[i],cs[i]),xytext=(0.50,atas*1.30),color=RED,fontsize=13,fontweight="bold",arrowprops=dict(arrowstyle="-",color=RED))
ax.text(0.50,atas*1.20,f"biaya Rp{fmt(cs[i])} juta",color=RED,fontsize=13,fontweight="bold")
j=int(np.argmin(np.abs(thr-0.5))); ax.scatter([thr[j]],[cs[j]],color=MUTED,s=70,zorder=5,marker="s")
# BEDA: posisi teks mengikuti tinggi kurva
ax.annotate(f"Default 0,50: Rp{fmt(cs[j])} juta",(thr[j],cs[j]),xytext=(0.06,atas*1.08),color=MUTED,fontsize=12,arrowprops=dict(arrowstyle="-",color=MUTED))
n_uji=f"{len(yte):,}".replace(",",".")  # BEDA: jumlah data uji dari data
ax.set_xlabel("Threshold skor fraud"); ax.set_ylabel(f"Total biaya (Rp juta, {n_uji} transaksi uji)"); ax.set_xlim(0,1); ax.set_ylim(0,atas*1.4)
for sp in ("top","right"): ax.spines[sp].set_visible(False)
# BEDA: lokasi grafik di fraud/keluaran/
fig.tight_layout(); fig.savefig(KELUARAN/"chart_cost.png",facecolor="white"); plt.close()
print("ok",thr[i],cs[i],cost(.5,25000))
