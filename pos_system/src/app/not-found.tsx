import type { Metadata } from "next";
import TidakBerlaku from "@/src/components/TidakBerlaku";
import { NAMA_RESTO } from "@/src/lib/konstanta";

export const metadata: Metadata = { title: `Tidak berlaku | ${NAMA_RESTO}` };

export default function TidakDitemukan() {
  return <TidakBerlaku />;
}
