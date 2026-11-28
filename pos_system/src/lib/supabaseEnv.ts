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
