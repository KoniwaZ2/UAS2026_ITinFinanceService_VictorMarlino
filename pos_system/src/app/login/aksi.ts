"use server";

import { redirect } from "next/navigation";
import { emailStaf } from "@/src/lib/akun";
import { BERANDA, cariStaf } from "@/src/lib/auth";
import { catatGalat, gagal } from "@/src/lib/galat";
import { klienServer } from "@/src/lib/supabase";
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

  const supabase = await klienServer();
  const { data, error } = await supabase.auth.signInWithPassword({ email: emailStaf(pengguna), password: sandi });
  if (error) {
    if (error.status === 429) return gagal("terlalu_sering");
    if (error.status === 400) return gagal("masuk_gagal");
    catatGalat("masuk", error);
    return gagal("layanan_gagal");
  }

  let staf: Staf | undefined;
  try {
    staf = await cariStaf(data.user.id);
  } catch (e) {
    catatGalat("masuk", e);
    await supabase.auth.signOut({ scope: "local" });
    return gagal("layanan_gagal");
  }
  if (!staf?.aktif) {
    await supabase.auth.signOut({ scope: "local" });
    return gagal("masuk_gagal");
  }

  redirect(BERANDA[staf.peran]);
}

export async function keluar(): Promise<never> {
  const supabase = await klienServer();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
