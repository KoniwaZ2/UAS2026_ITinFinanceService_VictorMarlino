import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./contoh.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ayam Kremes Sedap | Contoh tampilan POS",
  description: "Contoh tampilan pelanggan, dapur, pelayan, dan admin dengan data contoh.",
};

export default function ContohLayout({ children }: { children: React.ReactNode }) {
  return <div className={`flex flex-1 flex-col ${display.variable} ${body.variable}`}>{children}</div>;
}
