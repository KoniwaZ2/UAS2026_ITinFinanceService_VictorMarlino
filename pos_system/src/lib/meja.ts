import "server-only";
import { wajibStaf } from "./auth";
import { sql } from "./db";
import type { Meja } from "./tipe";

export async function daftarMeja(): Promise<Meja[]> {
  await wajibStaf("admin");
  const baris = await sql<Meja[]>`select no, kode_qr from public.meja order by no`;
  return [...baris];
}
