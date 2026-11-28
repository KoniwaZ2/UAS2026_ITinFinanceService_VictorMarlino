"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import PilihBahasa from "@/src/components/PilihBahasa";
import { useBahasa } from "@/src/lib/bahasa";
import { mundur } from "./useLangkah";

export default function KepalaLayar({ judul, ref }: { judul: string; ref: React.Ref<HTMLHeadingElement> }) {
  const { t } = useBahasa();
  return (
    <header className="judulLayar">
      <button type="button" className="garis bulat" aria-label={t("Kembali", "Back")} onClick={mundur}>
        <ArrowLeftIcon size={20} weight="bold" aria-hidden />
      </button>
      <h1 ref={ref} tabIndex={-1}>{judul}</h1>
      <PilihBahasa ringkas />
    </header>
  );
}
