import type { Metadata } from "next";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import FormMasuk from "./FormMasuk";

export const metadata: Metadata = { title: `Masuk staf | ${NAMA_RESTO}` };

export default function HalamanMasuk() {
  return <FormMasuk />;
}
