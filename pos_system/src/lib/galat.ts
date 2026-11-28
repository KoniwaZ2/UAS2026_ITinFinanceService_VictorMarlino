import "server-only";
import type { Hasil, KodeGalat } from "./tipe";

export const BERHASIL: Hasil = { ok: true };
export const gagal = (galat: KodeGalat): Hasil => ({ ok: false, galat });

// Hanya kode galat yang dicatat, agar data kiriman (termasuk sandi) tidak ikut masuk log.
export function catatGalat(konteks: string, e: unknown) {
  const { code, name } = (e ?? {}) as { code?: string; name?: string };
  console.error(`[${konteks}] ${code ?? name ?? "galat tidak dikenal"}`);
}
