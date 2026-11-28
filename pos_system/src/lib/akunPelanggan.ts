import "server-only";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { sql } from "./db";
import { catatGalat } from "./galat";
import { klienPelanggan } from "./supabase";
import { adaSesiPelanggan } from "./supabaseEnv";
import type { Id } from "./tipe";
import { tujuanSah } from "./validasi";

const COOKIE_TUJUAN = "tujuan_pelanggan";

export type Pelanggan = { id: Id; nama: string };

// Akun staf tidak pernah dianggap pelanggan.
export async function cariPelanggan(id: Id): Promise<Pelanggan | undefined> {
  const [pelanggan] = await sql<Pelanggan[]>`
    select p.id, p.nama from public.pelanggan p
    where p.id = ${id} and not exists (select 1 from public.staf s where s.id = p.id)
  `;
  return pelanggan;
}

// Akun bersifat opsional: galat apa pun dianggap belum masuk agar menu tetap bisa dipakai.
export async function pelangganSaatIni(): Promise<Pelanggan | null> {
  await connection();
  if (!adaSesiPelanggan((await cookies()).getAll())) return null;
  try {
    const supabase = await klienPelanggan();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email_confirmed_at) return null;
    return (await cariPelanggan(user.id)) ?? null;
  } catch (e) {
    unstable_rethrow(e);
    catatGalat("pelangganSaatIni", e);
    return null;
  }
}

// Tautan email tidak membawa halaman asal, jadi disimpan di cookie peramban ini.
export async function simpanTujuan(nilai: unknown) {
  const tujuan = tujuanSah(nilai);
  if (!tujuan) return;
  (await cookies()).set(COOKIE_TUJUAN, tujuan, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/pelanggan",
    maxAge: 60 * 60 * 24,
  });
}

export const tujuanTersimpan = async () => tujuanSah((await cookies()).get(COOKIE_TUJUAN)?.value);
