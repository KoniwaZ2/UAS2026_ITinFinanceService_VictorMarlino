// Dipakai juga oleh src/proxy.ts, jadi tidak boleh memuat kunci service role.
export function envSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const kunciAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !kunciAnon) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi di .env.local.");
  }
  return { url, kunciAnon };
}

// Sesi hanya dibaca server, jadi cookie tidak perlu terlihat oleh skrip di peramban.
export const OPSI_COOKIE = { httpOnly: true };

// Nama sendiri agar masuk sebagai pelanggan tidak menimpa sesi staf di peramban yang sama.
export const OPSI_COOKIE_PELANGGAN = {
  name: "sb-pelanggan",
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

// Cookie sesi bisa dipecah menjadi sb-pelanggan.0, sb-pelanggan.1, dan seterusnya.
export const adaSesiPelanggan = (daftar: { name: string }[]) =>
  daftar.some(({ name }) => name === OPSI_COOKIE_PELANGGAN.name || name.startsWith(`${OPSI_COOKIE_PELANGGAN.name}.`));
