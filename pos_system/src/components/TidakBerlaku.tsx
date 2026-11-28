"use client";

import Image from "next/image";
import Link from "next/link";
import PilihBahasa from "@/src/components/PilihBahasa";
import { useBahasa } from "@/src/lib/bahasa";
import { ALAMAT, NAMA_RESTO } from "@/src/lib/konstanta";

// Dipakai halaman 404 dan halaman pelanggan yang sesinya berakhir tanpa pembayaran.
export default function TidakBerlaku() {
  const { t } = useBahasa();

  return (
    <div className="aplikasi beranda takBerlaku">
      <header className="papan">
        <PilihBahasa />
        <div>
          <h1>{NAMA_RESTO}</h1>
          <p>{ALAMAT}</p>
        </div>
      </header>
      <main id="isi" className="petunjuk">
        <Image src="/assets/brand/Logo.png" alt="" width={160} height={160} />
        <h2>{t("Halaman ini tidak berlaku", "This page is not available")}</h2>
        <p>
          {t(
            "Tautan atau QR yang Anda buka tidak berlaku. Minta bantuan pelayan.",
            "The link or QR code you opened is not valid. Please ask a waiter for help.",
          )}
        </p>
        <Link href="/" className="tombol garis">{t("Ke beranda", "Go to the home page")}</Link>
      </main>
    </div>
  );
}
