import postgres from "postgres";

const sql = postgres(process.env.DB_LOKAL ?? "postgres://localhost:5432/ayam_kremes_offline", { max: 1 });

try {
  const [row] = await sql`select current_database() as database, current_user as user`;
  console.log("Connected:", row);
} catch (error) {
  console.error("Connection failed:", error.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
