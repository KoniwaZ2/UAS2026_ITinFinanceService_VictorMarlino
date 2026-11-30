// Dipakai juga oleh scripts/siapkan-db.mjs, jadi hanya boleh mengimpor modul bawaan Node.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const PANJANG = 64;

const turunkan = (sandi: string, garam: Buffer) =>
  new Promise<Buffer>((berhasil, gagal) => {
    scrypt(sandi, garam, PANJANG, (e, kunci) => (e ? gagal(e) : berhasil(kunci)));
  });

// Bentuk simpanan: garam.kunci (base64).
export async function hashSandi(sandi: string) {
  const garam = randomBytes(16);
  return `${garam.toString("base64")}.${(await turunkan(sandi, garam)).toString("base64")}`;
}

export async function cocokSandi(sandi: string, simpanan: string) {
  const [garam, kunci] = simpanan.split(".").map((b) => Buffer.from(b, "base64"));
  if (!garam?.length || kunci?.length !== PANJANG) return false;
  return timingSafeEqual(await turunkan(sandi, garam), kunci);
}
