import type { Metadata } from "next";
import { Suspense } from "react";
import { KerangkaAkun } from "@/src/components/pelanggan/LayarAkun";
import { tujuanTersimpan } from "@/src/lib/akunPelanggan";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import { tujuanSah } from "@/src/lib/validasi";
import FormLupa from "./FormLupa";

export const metadata: Metadata = { title: `Lupa sandi | ${NAMA_RESTO}`, robots: { index: false } };

type Props = { searchParams: Promise<{ kembali?: string | string[] }> };

async function Isi({ searchParams }: Props) {
  const { kembali } = await searchParams;
  return <FormLupa tujuan={tujuanSah(kembali) ?? (await tujuanTersimpan())} />;
}

export default function HalamanLupaSandi({ searchParams }: Props) {
  return (
    <Suspense fallback={<KerangkaAkun />}>
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
