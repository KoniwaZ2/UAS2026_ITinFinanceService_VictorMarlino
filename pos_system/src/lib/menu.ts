import "server-only";
import { wajibStaf } from "./auth";
import { sql } from "./db";
import type { Menu } from "./tipe";

export async function daftarMenuAdmin(): Promise<Menu[]> {
  await wajibStaf("admin");
  const baris = await sql<Menu[]>`
    select kode, nama_id, nama_en, ket_id, ket_en, harga, kategori, sub, jenis, foto, habis, dihapus_pada
    from public.menu
    where dihapus_pada is null
    order by kategori, sub nulls last, nama_id
  `;
  return [...baris];
}
