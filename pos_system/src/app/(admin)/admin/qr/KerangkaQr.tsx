"use client";

import { Kerangka } from "@/src/components/Kerangka";
import { useBahasa } from "@/src/lib/bahasa";

export default function KerangkaQr() {
  const { t } = useBahasa();

  return (
    <div className="halamanQr" aria-busy="true">
      <span className="sr-only" role="status">{t("Memuat QR meja", "Loading the table QR codes")}</span>
      <Kerangka className="cari" />
      <div className="kartuQr">
        {Array.from({ length: 6 }, (_, i) => (
          <Kerangka key={i} className="kartuQrKerangka" />
        ))}
      </div>
    </div>
  );
}
