import { NextResponse, type NextRequest } from "next/server";
import { namaCookie } from "@/src/lib/cookieSesi";

// Hanya pengalihan awal bila belum ada cookie. Sesi diperiksa di wajibStaf().
export function proxy(request: NextRequest) {
  // POST (server action) tidak dialihkan di sini: wajibStaf() yang menanganinya.
  if (request.method !== "POST" && !request.cookies.has(namaCookie.staf)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/pelayan/:path*", "/dapur/:path*"],
};
