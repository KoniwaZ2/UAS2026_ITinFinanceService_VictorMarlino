"use client";

import { useBahasa } from "@/src/lib/bahasa";

export function Kerangka({ className = "" }: { className?: string }) {
  return <span className={`kerangka ${className}`} aria-hidden />;
}

export function KerangkaMenu({ jumlah = 4 }: { jumlah?: number }) {
  const { t } = useBahasa();

  return (
    <div className="kerangkaMenu" aria-busy="true">
      <span className="sr-only" role="status">{t("Memuat menu", "Loading the menu")}</span>
      {Array.from({ length: jumlah }, (_, i) => (
        <div key={i}>
          <Kerangka className="persegi" />
          <Kerangka />
          <Kerangka />
          <Kerangka className="pendek" />
        </div>
      ))}
    </div>
  );
}
