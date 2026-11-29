import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { sql } from "./db";
import { akunSesi } from "./sesiMasuk";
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

// Staf aktif yang sedang masuk.
export const stafSaatIni = cache(async (): Promise<Staf | null> => {
  // Masa berlaku sesi bergantung pada jam, jadi tidak boleh ikut prerender.
  await connection();
  const id = await akunSesi("staf");
  if (!id) return null;

  const staf = await cariStaf(id);
  // Sesi milik akun nonaktif dibiarkan: Server Component tidak boleh menghapus cookie.
  return staf?.aktif ? staf : null;
});

// Penjaga untuk setiap halaman dan server action. Admin selalu lolos.
// Memakai redirect(), jadi jangan dipanggil di dalam try.
export async function wajibStaf(...boleh: Peran[]): Promise<Staf> {
  const staf = await stafSaatIni();
  if (!staf) redirect("/login");
  if (staf.peran !== "admin" && !boleh.includes(staf.peran)) redirect(BERANDA[staf.peran]);
  return staf;
}
