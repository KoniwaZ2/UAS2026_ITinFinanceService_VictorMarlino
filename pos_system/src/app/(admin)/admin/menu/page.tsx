import type { Metadata } from "next";
import { Suspense } from "react";
import { KerangkaDaftar } from "@/src/components/Kerangka";
import { wajibStaf } from "@/src/lib/auth";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import { daftarMenuAdmin } from "@/src/lib/menu";
import KelolaMenu from "./KelolaMenu";

export const metadata: Metadata = { title: `Menu | Admin ${NAMA_RESTO}` };

async function Isi() {
  await wajibStaf("admin");
  return <KelolaMenu menu={await daftarMenuAdmin()} />;
}

export default function HalamanMenu() {
  return (
    <Suspense fallback={<KerangkaDaftar />}>
      <Isi />
    </Suspense>
  );
}
