"use server";

import { refresh } from "next/cache";
import { wajibStaf } from "@/src/lib/auth";
import { sql } from "@/src/lib/db";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import { BATAS } from "@/src/lib/konstanta";
import type { Hasil } from "@/src/lib/tipe";

export async function tambahMeja(): Promise<Hasil> {
  await wajibStaf("admin");
  try {
    const penuh = await sql.begin(async (tx) => {
      // Kunci agar dua penambahan bersamaan tidak mendapat nomor yang sama.
      await tx`select pg_advisory_xact_lock(hashtext('public.meja.no'))`;
      const [{ nomor }] = await tx<{ nomor: number }[]>`select coalesce(max(no), 0)::int + 1 as nomor from public.meja`;
      if (nomor > BATAS.meja) return true;
      await tx`insert into public.meja (no) values (${nomor})`;
      return false;
    });
    if (penuh) return gagal("meja_maksimal");
  } catch (e) {
    catatGalat("tambahMeja", e);
    return gagal("layanan_gagal");
  }
  refresh();
  return BERHASIL;
}
