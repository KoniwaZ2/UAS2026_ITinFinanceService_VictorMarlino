import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { sql } from "./db";
import { klienServer } from "./supabase";
import type { Peran, Staf } from "./tipe";

export const BERANDA: Record<Peran, string> = {
  admin: "/admin",
  pelayan: "/pelayan",
  dapur: "/dapur",
};

export async function cariStaf(id: string): Promise<Staf | undefined> {
  const [staf] = await sql<Staf[]>`
    select id, nama, pengguna, peran, aktif from public.staf where id = ${id}
  `;
  return staf;
}

// Staf aktif yang sedang masuk. Sesi milik akun nonaktif atau tanpa baris staf diakhiri.
export const stafSaatIni = cache(async (): Promise<Staf | null> => {
  // Supabase membaca jam saat memeriksa sesi, jadi tidak boleh ikut prerender.
  await connection();
  const supabase = await klienServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const staf = await cariStaf(user.id);
  if (staf?.aktif) return staf;

  await supabase.auth.signOut({ scope: "local" });
  return null;
});

// Penjaga untuk setiap halaman dan server action. Admin selalu lolos.
// Memakai redirect(), jadi jangan dipanggil di dalam try.
export async function wajibStaf(...boleh: Peran[]): Promise<Staf> {
  const staf = await stafSaatIni();
  if (!staf) redirect("/login");
  if (staf.peran !== "admin" && !boleh.includes(staf.peran)) redirect(BERANDA[staf.peran]);
  return staf;
}
