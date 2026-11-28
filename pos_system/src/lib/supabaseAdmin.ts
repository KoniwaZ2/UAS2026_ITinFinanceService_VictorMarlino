import "server-only";
import { createClient } from "@supabase/supabase-js";
import { envSupabase } from "./supabaseEnv";

// Melewati semua pembatasan Supabase. Panggil hanya setelah wajibStaf("admin"),
// atau untuk menghapus akun pelanggan yang baru saja gagal didaftarkan.
export function klienAdmin() {
  const kunci = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!kunci) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY belum diisi di .env.local.");
  }
  return createClient(envSupabase().url, kunci, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
