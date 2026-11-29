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
      const [{ nomor }] = await tx<{ nomor: number }[]>`select coalesce(max(no), 0) + 1 as nomor from meja`;
      if (nomor > BATAS.meja) return true;
      await tx`insert into meja (no) values (${nomor})`;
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
