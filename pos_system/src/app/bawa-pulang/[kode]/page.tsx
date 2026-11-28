import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import HalamanPelanggan from "@/src/components/pelanggan/HalamanPelanggan";
import KerangkaPelanggan from "@/src/components/pelanggan/KerangkaPelanggan";
import { pelangganSaatIni } from "@/src/lib/akunPelanggan";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import { keadaanPelanggan } from "@/src/lib/pelanggan";
import "@/src/components/pelanggan/pelanggan.css";

export const metadata: Metadata = { title: `Bawa pulang | ${NAMA_RESTO}`, robots: { index: false } };

async function Isi({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const [awal, akun] = await Promise.all([keadaanPelanggan({ jenis: "take_away", kode }), pelangganSaatIni()]);
  if (awal.keadaan === "tidak_dikenal" || awal.keadaan === "tertutup") notFound();
  return <HalamanPelanggan key={kode} jenis="take_away" kode={kode} awal={awal} namaAkun={akun?.nama ?? null} />;
}

export default function HalamanBawaPulang({ params }: { params: Promise<{ kode: string }> }) {
  return (
    <Suspense fallback={<KerangkaPelanggan />}>
      <Isi params={params} />
    </Suspense>
  );
}
