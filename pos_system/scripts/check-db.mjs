import { berkasDb, buatSql } from "../src/lib/sqlite.ts";

const sql = buatSql();

try {
  const tabel = await sql`select name from sqlite_master where type = 'table' and name not like 'sqlite_%' order by name`;
  console.log("Database:", berkasDb());
  console.log("Tabel:", tabel.map((t) => t.name).join(", ") || "(kosong, jalankan npm run setup)");
} catch (error) {
  console.error("Connection failed:", error.message);
  process.exitCode = 1;
} finally {
  sql.end();
}
