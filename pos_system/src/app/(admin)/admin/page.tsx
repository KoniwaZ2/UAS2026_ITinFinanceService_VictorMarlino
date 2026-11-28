import { redirect } from "next/navigation";
import { Suspense } from "react";
import { KerangkaDaftar } from "@/src/components/Kerangka";
import { wajibStaf } from "@/src/lib/auth";

async function Alihkan(): Promise<never> {
  await wajibStaf("admin");
  redirect("/admin/menu");
}

export default function HalamanAdmin() {
  return (
    <Suspense fallback={<KerangkaDaftar />}>
      <Alihkan />
    </Suspense>
  );
}
