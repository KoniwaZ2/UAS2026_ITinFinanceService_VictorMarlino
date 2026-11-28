import type { Metadata } from "next";
import { Suspense } from "react";
import { wajibStaf } from "@/src/lib/auth";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import { daftarMeja } from "@/src/lib/meja";
import KartuQr from "./KartuQr";
import KerangkaQr from "./KerangkaQr";
import "./qr.css";

export const metadata: Metadata = { title: `QR meja | Admin ${NAMA_RESTO}` };

async function Isi() {
  await wajibStaf("admin");
  return <KartuQr meja={await daftarMeja()} />;
}

export default function HalamanQr() {
  return (
    <Suspense fallback={<KerangkaQr />}>
      <Isi />
    </Suspense>
  );
}
