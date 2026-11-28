import type { Metadata } from "next";
import { Suspense } from "react";
import { wajibStaf } from "@/src/lib/auth";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import { geserAcuan, laporanPenjualan } from "@/src/lib/laporan";
import KerangkaLaporan from "./KerangkaLaporan";
import LaporanPenjualan from "./LaporanPenjualan";
import "./laporan.css";

export const metadata: Metadata = { title: `Laporan | Admin ${NAMA_RESTO}` };

type Props = { searchParams: Promise<{ periode?: string | string[]; tanggal?: string | string[] }> };

async function Isi({ searchParams }: Props) {
  await wajibStaf("admin");
  const { periode, tanggal } = await searchParams;
  const laporan = await laporanPenjualan(periode, tanggal);
  return (
    <LaporanPenjualan
      laporan={laporan}
      sebelum={geserAcuan(laporan.periode, laporan.acuan, -1)}
      sesudah={geserAcuan(laporan.periode, laporan.acuan, 1)}
    />
  );
}

export default function HalamanLaporan({ searchParams }: Props) {
  return (
    <Suspense fallback={<KerangkaLaporan />}>
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
