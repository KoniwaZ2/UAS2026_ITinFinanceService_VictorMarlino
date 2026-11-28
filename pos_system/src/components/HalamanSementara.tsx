"use client";

import { useBahasa } from "@/src/lib/bahasa";
import type { Teks } from "@/src/lib/tipe";
import KepalaStaf from "./KepalaStaf";

export default function HalamanSementara({ judul, nama }: { judul: Teks; nama?: string }) {
  const { bahasa, t } = useBahasa();
  return (
    <>
      <KepalaStaf nama={nama} />
      <main id="isi" className="sementara">
        <h1>{judul[bahasa]}</h1>
        <p>{t("Halaman ini dikerjakan pada tahap berikutnya.", "This page will be built in a later stage.")}</p>
      </main>
    </>
  );
}
