import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { envSupabase, OPSI_COOKIE } from "./supabaseEnv";

export async function klienServer() {
  const toples = await cookies();
  const { url, kunciAnon } = envSupabase();

  return createServerClient(url, kunciAnon, {
    cookieOptions: OPSI_COOKIE,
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
