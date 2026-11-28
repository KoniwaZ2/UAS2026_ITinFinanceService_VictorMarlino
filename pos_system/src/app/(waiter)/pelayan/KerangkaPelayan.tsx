"use client";

import { Kerangka } from "@/src/components/Kerangka";
import { useBahasa } from "@/src/lib/bahasa";

export default function KerangkaPelayan() {
  const { t } = useBahasa();
  return (
    <main id="isi" className="isiPelayan" aria-busy="true">
      <h1>{t("Pelayan", "Waiter")}</h1>
      <span className="sr-only" role="status">{t("Memuat denah meja", "Loading the table map")}</span>
      <Kerangka className="cari" />
      <div className="denah">
        {Array.from({ length: 9 }, (_, i) => (
          <Kerangka key={i} className="petak" />
        ))}
      </div>
    </main>
  );
}
