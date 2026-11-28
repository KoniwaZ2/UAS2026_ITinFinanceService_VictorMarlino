import "server-only";
import { wajibStaf } from "./auth";
import { sql } from "./db";
import { DOMAIN_EMAIL_STAF } from "./konstanta";
import type { Staf } from "./tipe";

export const emailStaf = (pengguna: string) => `${pengguna}@${DOMAIN_EMAIL_STAF}`;

export async function daftarAkun(): Promise<Staf[]> {
  await wajibStaf("admin");
  const baris = await sql<Staf[]>`
    select id, nama, pengguna, peran, aktif from public.staf order by aktif desc, nama
  `;
  return [...baris];
}
