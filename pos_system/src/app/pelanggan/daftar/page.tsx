import type { Metadata } from "next";
import { Suspense } from "react";
import { KerangkaAkun } from "@/src/components/pelanggan/LayarAkun";
import { pelangganSaatIni, tujuanTersimpan } from "@/src/lib/akunPelanggan";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import { tujuanSah } from "@/src/lib/validasi";
import FormDaftar from "./FormDaftar";

export const metadata: Metadata = { title: `Daftar | ${NAMA_RESTO}`, robots: { index: false } };

type Props = { searchParams: Promise<{ kembali?: string | string[] }> };

async function Isi({ searchParams }: Props) {
  const [{ kembali }, akun] = await Promise.all([searchParams, pelangganSaatIni()]);
  const tujuan = tujuanSah(kembali) ?? (await tujuanTersimpan());
  return <FormDaftar tujuan={tujuan} nama={akun?.nama ?? null} />;
}

export default function HalamanDaftar({ searchParams }: Props) {
  return (
    <Suspense fallback={<KerangkaAkun />}>
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
