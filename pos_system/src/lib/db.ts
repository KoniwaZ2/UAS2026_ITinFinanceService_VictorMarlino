import "server-only";
import { buatSql, type Sql } from "./sqlite";

export type { TransactionSql } from "./sqlite";

// Reuse one connection across hot reloads.
const globalForDb = globalThis as unknown as { sql?: Sql };

export const sql = globalForDb.sql ?? buatSql();

if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;
