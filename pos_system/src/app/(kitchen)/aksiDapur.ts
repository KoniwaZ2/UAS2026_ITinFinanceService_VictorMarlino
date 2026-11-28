"use server";

import { refresh } from "next/cache";
import { wajibStaf } from "@/src/lib/auth";
import { sql } from "@/src/lib/db";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import type { Hasil, Id, StatusDapur } from "@/src/lib/tipe";
import { uuidSah } from "@/src/lib/validasi";

// Syarat status asal ada di update itu sendiri, jadi dari dua tekanan bersamaan hanya satu yang berlaku.
export async function majukanPesanan(id: Id, ke: StatusDapur): Promise<Hasil> {
  await wajibStaf("dapur");
  if (!uuidSah(id) || (ke !== "dimasak" && ke !== "siap")) return gagal("data_tidak_valid");

  let berubah: number;
  try {
    const { count } = await sql`
      update public.pesanan p set status = ${ke}
      where p.id = ${id} and p.status = ${ke === "dimasak" ? "baru" : "dimasak"}
        and exists (select 1 from public.v_pesanan_dapur d where d.id = p.id)
    `;
    berubah = count;
  } catch (e) {
    catatGalat("majukanPesanan", e);
    return gagal("layanan_gagal");
  }
  refresh();
  return berubah ? BERHASIL : gagal("status_pesanan_berubah");
}
