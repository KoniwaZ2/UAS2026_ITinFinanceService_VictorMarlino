"use client";

import { GlobeIcon } from "@phosphor-icons/react";
import { useBahasa } from "@/src/lib/bahasa";

export default function PilihBahasa({ ringkas }: { ringkas?: boolean }) {
  const { bahasa, gantiBahasa } = useBahasa();
  const tujuan = bahasa === "id" ? "en" : "id";
  const nama = tujuan === "en" ? "English" : "Bahasa Indonesia";

  return (
    <button
      type="button"
      className="garis ikon pilihBahasa"
      lang={tujuan}
      aria-label={ringkas ? `${tujuan.toUpperCase()}, ${nama}` : undefined}
      onClick={() => gantiBahasa(tujuan)}
    >
      <GlobeIcon size={18} weight="bold" aria-hidden />
      {ringkas ? tujuan.toUpperCase() : nama}
    </button>
  );
}
