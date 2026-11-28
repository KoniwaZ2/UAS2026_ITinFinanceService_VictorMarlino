"use client";

import { Kerangka } from "@/src/components/Kerangka";
import { useBahasa } from "@/src/lib/bahasa";

export default function KerangkaPelayan() {
  const { t } = useBahasa();
  return (
    <main id="isi" className="isiStaf" aria-busy="true">
      <div className="judulStaf">
        <h1>{t("Pelayan", "Waiter")}</h1>
      </div>
      <span className="sr-only" role="status">{t("Memuat tugas", "Loading the tasks")}</span>
      <Kerangka className="tabKerangka" />
      <Kerangka className="cari" />
      <div className="tugas">
        {Array.from({ length: 4 }, (_, i) => (
          <Kerangka key={i} className="kartuKerangka" />
        ))}
      </div>
    </main>
  );
}
