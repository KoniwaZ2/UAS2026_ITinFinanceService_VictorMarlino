// Menampilkan hash sandi setiap akun staf (kolom akun.sandi_hash, format garam.kunci base64).
import { buatSql } from "../src/lib/sqlite.ts";

const sql = buatSql();

try {
  const baris = await sql`
    select s.pengguna, s.nama, s.peran, s.aktif, a.sandi_hash
    from akun a join staf s on s.id = a.id
    order by s.pengguna
  `;
  if (!baris.length) console.log("(kosong, jalankan npm run setup)");
  else for (const b of baris) console.log(`${b.pengguna} (${b.peran}): ${b.sandi_hash}`);
} catch (error) {
  console.error("Connection failed:", error.message);
  process.exitCode = 1;
} finally {
  sql.end();
}
