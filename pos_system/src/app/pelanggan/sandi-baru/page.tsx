import type { Metadata } from "next";
import { Suspense } from "react";
import { KerangkaAkun } from "@/src/components/pelanggan/LayarAkun";
import { pelangganSaatIni, tujuanTersimpan } from "@/src/lib/akunPelanggan";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import FormSandi from "./FormSandi";

export const metadata: Metadata = { title: `Sandi baru | ${NAMA_RESTO}`, robots: { index: false } };

async function Isi() {
  const akun = await pelangganSaatIni();
  return <FormSandi nama={akun?.nama ?? null} tujuan={await tujuanTersimpan()} />;
}

export default function HalamanSandiBaru() {
  return (
    <Suspense fallback={<KerangkaAkun />}>
      <Isi />
    </Suspense>
  );
}
