import "server-only";
import { type CookieOptionsWithName, createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { envSupabase, OPSI_COOKIE, OPSI_COOKIE_PELANGGAN } from "./supabaseEnv";

export async function klienServer(cookieOptions: CookieOptionsWithName = OPSI_COOKIE) {
  const toples = await cookies();
  const { url, kunciAnon } = envSupabase();

  return createServerClient(url, kunciAnon, {
    cookieOptions,
    cookies: {
      getAll: () => toples.getAll(),
      setAll: (daftar) => {
        try {
          daftar.forEach(({ name, value, options }) => toples.set(name, value, options));
        } catch {
          // Server Component tidak boleh menulis cookie; penyegaran sesi ditangani src/proxy.ts.
        }
      },
    },
  });
}

export const klienPelanggan = () => klienServer(OPSI_COOKIE_PELANGGAN);

// Untuk mendaftar dan meminta email: tidak menulis cookie apa pun.
export function klienTanpaSesi() {
  const { url, kunciAnon } = envSupabase();
  return createClient(url, kunciAnon, { auth: { persistSession: false, autoRefreshToken: false } });
}
