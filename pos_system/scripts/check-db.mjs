// Connection test: node --env-file=.env.local scripts/check-db.mjs
import postgres from "postgres";

const url = process.env.DATABASE_URL;

if (!url || url.includes("[YOUR-DATABASE-PASSWORD]")) {
  console.error("Set your database password in .env.local first.");
  process.exit(1);
}

let sql;
try {
  sql = postgres(url, { ssl: "require", max: 1, connect_timeout: 10 });
  const [row] = await sql`select current_database() as db, current_user as usr`;
  console.log(`Connected to "${row.db}" as ${row.usr}`);
} catch (error) {
  // Print only code and message so the connection string never reaches the log.
  console.error(`Connection failed: ${error.code ?? ""} ${error.message}`);
  process.exitCode = 1;
} finally {
  await sql?.end();
}
