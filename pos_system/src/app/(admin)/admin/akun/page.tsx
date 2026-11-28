import type { Metadata } from "next";
import { Suspense } from "react";
import { KerangkaDaftar } from "@/src/components/Kerangka";
import { daftarAkun } from "@/src/lib/akun";
import { wajibStaf } from "@/src/lib/auth";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import KelolaAkun from "./KelolaAkun";

export const metadata: Metadata = { title: `Akun | Admin ${NAMA_RESTO}` };

async function Isi() {
  const saya = await wajibStaf("admin");
  return <KelolaAkun akun={await daftarAkun()} idSaya={saya.id} />;
}

export default function HalamanAkun() {
  return (
    <Suspense fallback={<KerangkaDaftar />}>
      <Isi />
    </Suspense>
  );
}
