import "server-only";
import postgres from "postgres";

// Versi offline sengaja tidak membaca DATABASE_URL, agar .env.local lama tidak menyambung ke database online.
const url = process.env.DB_LOKAL ?? "postgres://localhost:5432/ayam_kremes_offline";

// Reuse one client across hot reloads so dev mode doesn't exhaust connections.
const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

export const sql = globalForDb.sql ?? postgres(url, { max: 5 });

if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;
