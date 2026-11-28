import type { Metadata } from "next";
import { Suspense } from "react";
import HalamanSementara from "@/src/components/HalamanSementara";
import { wajibStaf } from "@/src/lib/auth";
import { NAMA_RESTO } from "@/src/lib/konstanta";

export const metadata: Metadata = { title: `Pelayan | ${NAMA_RESTO}` };

const JUDUL = { id: "Pelayan", en: "Waiter" };

async function Isi() {
  const staf = await wajibStaf("pelayan");
  return <HalamanSementara judul={JUDUL} nama={staf.nama} />;
}

export default function HalamanPelayan() {
  return (
    <div className="aplikasi">
      <Suspense fallback={<HalamanSementara judul={JUDUL} />}>
        <Isi />
      </Suspense>
    </div>
  );
}
