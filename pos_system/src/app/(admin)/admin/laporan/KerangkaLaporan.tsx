"use client";

import { Kerangka } from "@/src/components/Kerangka";
import { useBahasa } from "@/src/lib/bahasa";

function KerangkaHasil() {
  const { t } = useBahasa();

  return (
    <div className="kerangkaHasil" aria-busy="true">
      <span className="sr-only" role="status">{t("Memuat laporan", "Loading the report")}</span>
      <Kerangka className="judulKerangka" />
      <Kerangka className="angkaKerangka" />
      <div className="tigaKerangka">
        <Kerangka />
        <Kerangka />
        <Kerangka />
      </div>
      {Array.from({ length: 5 }, (_, i) => (
        <Kerangka key={i} className="barisKerangka" />
      ))}
    </div>
  );
}

export default function KerangkaLaporan() {
  return (
    <div className="laporan">
      <div className="kendali">
        <Kerangka className="kendaliKerangka" />
        <Kerangka className="kendaliKerangka" />
      </div>
      <KerangkaHasil />
    </div>
  );
}
