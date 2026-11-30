// Membuat berkas database, memasang skema dan menu awal, lalu membuat admin pertama.
// `npm run setup` aman diulang. `npm run setup -- --ulang` menghapus seluruh data.
import { randomBytes } from "node:crypto";
import { readFile, rm } from "node:fs/promises";
import { hashSandi } from "../src/lib/sandi.ts";
import { berkasDb, buatSql } from "../src/lib/sqlite.ts";

try {
  if (process.argv.includes("--ulang")) {
    for (const akhiran of ["", "-wal", "-shm"]) await rm(berkasDb() + akhiran, { force: true });
  }

  const sql = buatSql();
  const [terpasang] = await sql`select 1 from sqlite_master where type = 'table' and name = 'staf'`;
  if (!terpasang) {
    const berkas = await Promise.all(
      ["skema.sql", "data_awal.sql"].map((b) => readFile(new URL(`../db/${b}`, import.meta.url), "utf8")),
    );
    // Satu transaksi: skema tidak boleh terpasang setengah.
    await sql.begin(async () => sql.berkas(berkas.join("\n")));
    console.log(`Database dibuat di ${berkasDb()} beserta 8 meja dan menu awal.`);
  }

  const [admin] = await sql`select 1 from staf where peran = 'admin' and aktif limit 1`;
  if (!admin) {
    const sandi = process.env.SANDI_ADMIN || randomBytes(9).toString("base64url");
    if (sandi.length < 8) throw new Error("SANDI_ADMIN minimal 8 karakter.");
    const hash = await hashSandi(sandi);
    await sql.begin(async (tx) => {
      const [{ id }] = await tx`insert into akun (sandi_hash) values (${hash}) returning id`;
      await tx`insert into staf (id, nama, pengguna, peran) values (${id}, 'Admin', 'admin', 'admin')`;
    });
    console.log(`Admin dibuat. Nama pengguna: admin. Sandi: ${sandi}`);
    console.log("Catat sandinya sekarang; tidak ditampilkan lagi.");
  } else {
    console.log("Database sudah siap.");
  }
  sql.end();
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
