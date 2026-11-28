import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import Notifikasi from "@/src/components/Notifikasi";
import { SinkronBahasa } from "@/src/lib/bahasa";
import { NAMA_RESTO, SKRIP_BAHASA } from "@/src/lib/konstanta";
import "./globals.css";
import "@/src/components/komponen.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin"] });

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
