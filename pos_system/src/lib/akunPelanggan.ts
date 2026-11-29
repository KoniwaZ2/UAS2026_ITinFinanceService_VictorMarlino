import "server-only";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { sql } from "./db";
import { catatGalat } from "./galat";
import { akunSesi } from "./sesiMasuk";
import type { Id } from "./tipe";

export type Pelanggan = { id: Id; nama: string };

// Akun bersifat opsional: galat apa pun dianggap belum masuk agar menu tetap bisa dipakai.
export async function pelangganSaatIni(): Promise<Pelanggan | null> {
  await connection();
  try {
    const id = await akunSesi("pelanggan");
    if (!id) return null;
    const [pelanggan] = await sql<Pelanggan[]>`select id, nama from public.pelanggan where id = ${id}`;
    return pelanggan ?? null;
  } catch (e) {
    unstable_rethrow(e);
    catatGalat("pelangganSaatIni", e);
    return null;
  }
}
