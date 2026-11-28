import "server-only";
import { wajibStaf } from "./auth";
import { menuAktif } from "./menu";
import { pesananTerbuka } from "./pesanan";
import type { DataDapur } from "./tipe";

// Antrean wajib dari v_pesanan_dapur: take away yang belum lunas tidak boleh tampil.
export async function daftarDapur(): Promise<DataDapur> {
  await wajibStaf("dapur");
  const [pesanan, menu] = await Promise.all([pesananTerbuka("v_pesanan_dapur"), menuAktif()]);
  return { pesanan, menu };
}
