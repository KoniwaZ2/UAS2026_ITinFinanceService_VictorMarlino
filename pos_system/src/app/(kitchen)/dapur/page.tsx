import type { Metadata } from "next";
import { Suspense } from "react";
import KepalaStaf from "@/src/components/KepalaStaf";
import { wajibStaf } from "@/src/lib/auth";
import { daftarDapur } from "@/src/lib/dapur";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import Dapur from "./Dapur";
import KerangkaDapur from "./KerangkaDapur";
import "@/src/components/staf.css";
import "./dapur.css";

export const metadata: Metadata = { title: `Dapur | ${NAMA_RESTO}` };

async function Isi() {
  const staf = await wajibStaf("dapur");
  const awal = await daftarDapur();
  return (
    <>
      <KepalaStaf nama={staf.nama} />
      <Dapur awal={awal} admin={staf.peran === "admin"} />
    </>
  );
}

export default function HalamanDapur() {
  return (
    <div className="aplikasi staf dapur">
      <Suspense
        fallback={
          <>
            <KepalaStaf />
            <KerangkaDapur />
          </>
        }
      >
        <Isi />
      </Suspense>
    </div>
  );
}
