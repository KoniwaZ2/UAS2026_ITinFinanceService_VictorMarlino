// Dipakai juga oleh src/proxy.ts. Nama terpisah agar sesi pelanggan tidak menimpa sesi staf.
export const namaCookie = { staf: "sesi-staf", pelanggan: "sesi-pelanggan" } as const;

export type JenisSesi = keyof typeof namaCookie;
