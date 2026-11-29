import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";
import { type JenisSesi, namaCookie } from "./cookieSesi";
import type { Id } from "./tipe";

const HARI = 7;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

const tokenDari = async (jenis: JenisSesi) => (await cookies()).get(namaCookie[jenis])?.value;

// Hanya dipanggil dari server action: menulis cookie.
export async function mulaiSesi(jenis: JenisSesi, akunId: Id) {
  await akhiriSesi(jenis);
  const token = randomBytes(32).toString("base64url");
  await sql`
    insert into public.sesi_masuk (token_hash, akun_id, kedaluwarsa)
    values (${hash(token)}, ${akunId}, now() + make_interval(days => ${HARI}))
  `;
  await sql`delete from public.sesi_masuk where kedaluwarsa < now()`;
  // Tanpa secure: versi offline dibuka lewat http di jaringan lokal.
  (await cookies()).set(namaCookie[jenis], token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: HARI * 24 * 60 * 60,
  });
}

export async function akunSesi(jenis: JenisSesi): Promise<Id | null> {
  const token = await tokenDari(jenis);
  if (!token) return null;
  const [sesi] = await sql<{ akun_id: Id }[]>`
    select akun_id from public.sesi_masuk where token_hash = ${hash(token)} and kedaluwarsa > now()
  `;
  return sesi?.akun_id ?? null;
}

export async function akhiriSesi(jenis: JenisSesi) {
  const token = await tokenDari(jenis);
  if (!token) return;
  await sql`delete from public.sesi_masuk where token_hash = ${hash(token)}`;
  (await cookies()).delete(namaCookie[jenis]);
}
