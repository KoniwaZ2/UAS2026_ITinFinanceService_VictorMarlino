import "server-only";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local.");
}

// Reuse one client across hot reloads so dev mode doesn't exhaust the pooler.
const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

// Transaction pooler Supabase tidak mendukung prepared statement. Koneksi menganggur dilepas agar jatah pooler tidak habis.
export const sql =
  globalForDb.sql ?? postgres(connectionString, { ssl: "require", max: 5, prepare: false, idle_timeout: 20 });

if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;
