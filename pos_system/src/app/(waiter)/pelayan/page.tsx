import type { Metadata } from "next";
import { Suspense } from "react";
import KepalaStaf from "@/src/components/KepalaStaf";
import { wajibStaf } from "@/src/lib/auth";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import { daftarPelayan } from "@/src/lib/pelayan";
import KerangkaPelayan from "./KerangkaPelayan";
import Pelayan from "./Pelayan";
import "@/src/components/staf.css";
import "./pelayan.css";

export const metadata: Metadata = { title: `Pelayan | ${NAMA_RESTO}` };

async function Isi() {
  const staf = await wajibStaf("pelayan");
  const awal = await daftarPelayan();
  return (
    <>
      <KepalaStaf nama={staf.nama} />
      <Pelayan awal={awal} admin={staf.peran === "admin"} />
    </>
  );
}

export default function HalamanPelayan() {
  return (
    <div className="aplikasi staf pelayan">
      <Suspense
        fallback={
          <>
            <KepalaStaf />
            <KerangkaPelayan />
          </>
        }
      >
        <Isi />
      </Suspense>
    </div>
  );
}
