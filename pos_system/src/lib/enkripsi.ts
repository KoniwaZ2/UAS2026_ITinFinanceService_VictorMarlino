import "server-only";
import { createCipheriv, randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { folderData } from "./penyimpanan";

// Kunci 32 byte (base64) dibuat otomatis sekali di data/kunci.key. null bila isinya rusak.
export function kunciEnkripsi(): Buffer | null {
  const berkas = path.join(folderData, "kunci.key");
  mkdirSync(folderData, { recursive: true });
  try {
    // flag wx: tidak pernah menimpa kunci yang sudah ada.
    writeFileSync(berkas, randomBytes(32).toString("base64"), { flag: "wx", mode: 0o600 });
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
  }
  const isi = readFileSync(berkas, "utf8").trim();
  return /^[A-Za-z0-9+/]{43}=$/.test(isi) ? Buffer.from(isi, "base64") : null;
}

// Bentuk simpanan: iv.tag.isi, masing-masing base64.
export function enkripsi(teks: string, kunci: Buffer): string {
  const iv = randomBytes(12);
  const penyandi = createCipheriv("aes-256-gcm", kunci, iv);
  const isi = Buffer.concat([penyandi.update(teks, "utf8"), penyandi.final()]);
  return [iv, penyandi.getAuthTag(), isi].map((bagian) => bagian.toString("base64")).join(".");
}
