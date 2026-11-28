"use client";

import { Kerangka } from "@/src/components/Kerangka";
import { useBahasa } from "@/src/lib/bahasa";

export default function KerangkaDapur() {
  const { t } = useBahasa();
  return (
    <main id="isi" className="isiStaf" aria-busy="true">
      <div className="judulStaf">
        <h1>{t("Dapur", "Kitchen")}</h1>
      </div>
      <span className="sr-only" role="status">{t("Memuat antrean pesanan", "Loading the order queue")}</span>
      <Kerangka className="tabKerangka" />
      <Kerangka className="cari" />
      <div className="kolom">
        {[0, 1, 2].map((i) => (
          <div key={i} className="daftarTiket">
            <Kerangka className="tiketKerangka" />
            <Kerangka className="tiketKerangka" />
          </div>
        ))}
      </div>
    </main>
  );
}
