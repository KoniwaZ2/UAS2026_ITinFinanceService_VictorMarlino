import type { Metadata } from "next";
import localFont from "next/font/local";
import Notifikasi from "@/src/components/Notifikasi";
import { SinkronBahasa } from "@/src/lib/bahasa";
import { NAMA_RESTO, SKRIP_BAHASA } from "@/src/lib/konstanta";
import "./globals.css";
import "@/src/components/komponen.css";

// Berkas font disimpan di repo agar build dan jalan tanpa internet.
const display = localFont({ src: "./_font/bricolage-grotesque.woff2", variable: "--font-display", weight: "200 800" });
const body = localFont({ src: "./_font/plus-jakarta-sans.woff2", variable: "--font-body", weight: "200 800" });

export const metadata: Metadata = {
  title: NAMA_RESTO,
  description: "Pesan makan di sini atau bawa pulang di Ayam Kremes Sedap.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: SKRIP_BAHASA }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Notifikasi />
        <SinkronBahasa />
      </body>
    </html>
  );
}
