// Membuat database lokal, memasang skema dan menu awal, lalu membuat admin pertama.
// `npm run setup` aman diulang. `npm run setup -- --ulang` menghapus seluruh data.
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import postgres from "postgres";
import { hashSandi } from "../src/lib/sandi.ts";

const url = new URL(process.env.DB_LOKAL ?? "postgres://localhost:5432/ayam_kremes_offline");
const nama = url.pathname.slice(1);
const ulang = process.argv.includes("--ulang");
const diam = { max: 1, onnotice: () => {} };

try {
  const induk = postgres(new URL("/postgres", url).href, diam);
  if (ulang) await induk`drop database if exists ${induk(nama)} with (force)`;
  const [ada] = await induk`select 1 from pg_database where datname = ${nama}`;
  if (!ada) await induk`create database ${induk(nama)}`;
  await induk.end();

  const sql = postgres(url.href, diam);
  const [{ terpasang }] = await sql`select to_regclass('public.staf') is not null as terpasang`;
  if (!terpasang) {
    // Satu transaksi: skema tidak boleh terpasang setengah.
    const berkas = await Promise.all(
      ["skema.sql", "data_awal.sql"].map((b) => readFile(new URL(`../db/${b}`, import.meta.url), "utf8")),
    );
    await sql.begin(async (tx) => {
      for (const isi of berkas) await tx.unsafe(isi);
    });
    console.log(`Database ${nama} dibuat beserta 8 meja dan menu awal.`);
  }

  const [admin] = await sql`select 1 from public.staf where peran = 'admin' and aktif limit 1`;
  if (!admin) {
    const sandi = process.env.SANDI_ADMIN || randomBytes(9).toString("base64url");
    if (sandi.length < 8) throw new Error("SANDI_ADMIN minimal 8 karakter.");
    const hash = await hashSandi(sandi);
    await sql.begin(async (tx) => {
      const [{ id }] = await tx`insert into public.akun (sandi_hash) values (${hash}) returning id`;
      await tx`insert into public.staf (id, nama, pengguna, peran) values (${id}, 'Admin', 'admin', 'admin')`;
    });
    console.log(`Admin dibuat. Nama pengguna: admin. Sandi: ${sandi}`);
    console.log("Catat sandinya sekarang; tidak ditampilkan lagi.");
  } else {
    console.log("Database sudah siap.");
  }
  await sql.end();
} catch (e) {
  console.error(e.code === "ECONNREFUSED" ? "PostgreSQL belum berjalan. Lihat README, bagian Menyalakan PostgreSQL." : e.message);
  process.exit(1);
}
