import "server-only";
import { createCipheriv, randomBytes } from "node:crypto";

// KUNCI_ENKRIPSI: 32 byte dalam base64. null bila kosong atau salah bentuk.
export function kunciEnkripsi(): Buffer | null {
  const isi = process.env.KUNCI_ENKRIPSI?.trim() ?? "";
  return /^[A-Za-z0-9+/]{43}=$/.test(isi) ? Buffer.from(isi, "base64") : null;
}

// Bentuk simpanan: iv.tag.isi, masing-masing base64.
export function enkripsi(teks: string, kunci: Buffer): string {
  const iv = randomBytes(12);
  const penyandi = createCipheriv("aes-256-gcm", kunci, iv);
  const isi = Buffer.concat([penyandi.update(teks, "utf8"), penyandi.final()]);
  return [iv, penyandi.getAuthTag(), isi].map((bagian) => bagian.toString("base64")).join(".");
}
