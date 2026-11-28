import type { Metadata } from "next";
import { Suspense } from "react";
import { KerangkaAkun } from "@/src/components/pelanggan/LayarAkun";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import { tokenEmailSah } from "@/src/lib/validasi";
import Konfirmasi from "./Konfirmasi";

export const metadata: Metadata = { title: `Konfirmasi email | ${NAMA_RESTO}`, robots: { index: false } };

type Props = { searchParams: Promise<{ token_hash?: string | string[]; type?: string | string[] }> };

// Membuka halaman tidak memakai token: pemindai tautan di email tidak boleh menghabiskannya.
async function Isi({ searchParams }: Props) {
  const { token_hash, type } = await searchParams;
  const sah = tokenEmailSah(token_hash) && (type === "email" || type === "recovery");
  return <Konfirmasi key={String(token_hash)} tautan={sah ? { token: token_hash, jenis: type } : null} />;
}

export default function HalamanKonfirmasi({ searchParams }: Props) {
  return (
    <Suspense fallback={<KerangkaAkun />}>
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
