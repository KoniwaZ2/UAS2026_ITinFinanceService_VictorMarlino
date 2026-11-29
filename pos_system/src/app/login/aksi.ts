"use server";

import { redirect } from "next/navigation";
import { BERANDA } from "@/src/lib/auth";
import { sql } from "@/src/lib/db";
import { catatGalat, gagal } from "@/src/lib/galat";
import { cocokSandi } from "@/src/lib/sandi";
import { akhiriSesi, mulaiSesi } from "@/src/lib/sesiMasuk";
import type { Hasil, Staf } from "@/src/lib/tipe";
import { bacaPengguna } from "@/src/lib/validasi";

// Sandi selalu dikirim lewat FormData: next dev mencetak argumen biasa server action ke terminal.
export async function masuk(_sebelum: Hasil | null, formData: FormData): Promise<Hasil> {
  const isianPengguna = formData?.get?.("pengguna");
  const sandi = formData?.get?.("sandi");
  if (typeof isianPengguna !== "string" || !isianPengguna.trim() || typeof sandi !== "string" || !sandi) {
    return gagal("isian_kosong");
  }
  const pengguna = bacaPengguna(isianPengguna);
  if (!pengguna) return gagal("masuk_gagal");

  let staf: (Staf & { sandi_hash: string }) | undefined;
  try {
    [staf] = await sql<(Staf & { sandi_hash: string })[]>`
      select s.id, s.nama, s.pengguna, s.peran, s.aktif, a.sandi_hash
      from public.staf s join public.akun a on a.id = s.id
      where s.pengguna = ${pengguna}
    `;
    if (!staf?.aktif || !(await cocokSandi(sandi, staf.sandi_hash))) return gagal("masuk_gagal");
    await mulaiSesi("staf", staf.id);
  } catch (e) {
    catatGalat("masuk", e);
    return gagal("layanan_gagal");
  }

  redirect(BERANDA[staf.peran]);
}

export async function keluar(): Promise<never> {
  await akhiriSesi("staf");
  redirect("/login");
}
