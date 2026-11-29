"use client";

import Image from "next/image";
import Link from "next/link";
import { Kerangka } from "@/src/components/Kerangka";
import PilihBahasa from "@/src/components/PilihBahasa";
import { useBahasa } from "@/src/lib/bahasa";
import { ALAMAT, NAMA_RESTO } from "@/src/lib/konstanta";
import { GambarHeader, LogoResto } from "./Merek";
import "./pelanggan.css";

export const tautanAkun = (halaman: "masuk" | "daftar" | "lupa-sandi", tujuan: string | null) =>
  `/pelanggan/${halaman}${tujuan ? `?kembali=${encodeURIComponent(tujuan)}` : ""}`;

// Kerangka halaman akun pelanggan, tata letaknya mengikuti halaman pemberitahuan.
export default function LayarAkun({ judul, children }: { judul?: string; children: React.ReactNode }) {
  return (
    <div className="aplikasi pelanggan">
      <main id="isi" className="kolom pemberitahuan layarAkun">
        <div className="spanduk">
          <PilihBahasa ringkas />
          <GambarHeader />
          <span className="lambangResto">
            <Image src="/assets/brand/Logo.png" alt="" width={1024} height={1024} sizes="(min-width: 900px) 750px, 1px" />
          </span>
          <p className="namaPanel">{NAMA_RESTO}</p>
          <p className="alamatPanel">{ALAMAT}</p>
        </div>
        <div className="kartuResto">
          <LogoResto />
          <div>
            <strong>{NAMA_RESTO}</strong>
            <small>{ALAMAT}</small>
          </div>
        </div>
        <div className="isiPemberitahuan">
          {judul && <h1>{judul}</h1>}
          {children}
        </div>
      </main>
    </div>
  );
}

export function KerangkaAkun() {
  const { t } = useBahasa();
  return (
    <LayarAkun>
      <div className="formulir" aria-busy="true">
        <span className="sr-only" role="status">{t("Memuat halaman", "Loading the page")}</span>
        <Kerangka className="pendek" />
        <Kerangka className="isianKerangka" />
        <Kerangka className="isianKerangka" />
        <Kerangka className="isianKerangka" />
      </div>
    </LayarAkun>
  );
}

export function KembaliMenu({ tujuan, utama }: { tujuan: string | null; utama?: boolean }) {
  const { t } = useBahasa();
  if (tujuan) {
    return (
      <Link href={tujuan} className={utama ? "tombol utama" : "tautan"}>
        {t("Kembali ke menu", "Back to the menu")}
      </Link>
    );
  }
  return (
    <>
      <p className="redup">{t("Untuk memesan, scan QR di meja atau QR bawa pulang.", "To order, scan the QR on your table or your take away QR.")}</p>
      <Link href="/" className="tautan">{t("Ke beranda", "Go to the home page")}</Link>
    </>
  );
}
