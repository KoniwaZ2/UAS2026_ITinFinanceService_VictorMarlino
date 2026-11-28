import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { adaSesiPelanggan, envSupabase, OPSI_COOKIE, OPSI_COOKIE_PELANGGAN } from "@/src/lib/supabaseEnv";

const TERLINDUNG = /^\/(admin|pelayan|dapur)(\/|$)/;
const AREA_PELANGGAN = /^\/(meja|bawa-pulang|pelanggan)(\/|$)/;

// Hanya menyegarkan sesi dan pengalihan awal. Otorisasi ada di wajibStaf().
export async function proxy(request: NextRequest) {
  const pelanggan = AREA_PELANGGAN.test(request.nextUrl.pathname);
  // Pelanggan tanpa akun tidak perlu memanggil Supabase.
  if (pelanggan && !adaSesiPelanggan(request.cookies.getAll())) return NextResponse.next();

  let respons = NextResponse.next({ request });
  const { url, kunciAnon } = envSupabase();

  const supabase = createServerClient(url, kunciAnon, {
    cookieOptions: pelanggan ? OPSI_COOKIE_PELANGGAN : OPSI_COOKIE,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (daftar, header) => {
        daftar.forEach(({ name, value }) => request.cookies.set(name, value));
        respons = NextResponse.next({ request });
        daftar.forEach(({ name, value, options }) => respons.cookies.set(name, value, options));
        Object.entries(header).forEach(([nama, isi]) => respons.headers.set(nama, isi));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // POST (server action) tidak dialihkan di sini: wajibStaf() yang menanganinya.
  if (!user && request.method !== "POST" && TERLINDUNG.test(request.nextUrl.pathname)) {
    const alih = NextResponse.redirect(new URL("/login", request.url));
    respons.cookies.getAll().forEach((cookie) => alih.cookies.set(cookie));
    return alih;
  }

  return respons;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/pelayan/:path*",
    "/dapur/:path*",
    "/login",
    "/meja/:path*",
    "/bawa-pulang/:path*",
    "/pelanggan/:path*",
  ],
};
