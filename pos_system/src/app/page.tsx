"use client";

import { QrCodeIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import PilihBahasa from "@/src/components/PilihBahasa";
import PindaiQr from "@/src/components/PindaiQr";
import { useBahasa } from "@/src/lib/bahasa";
import { ALAMAT, NAMA_RESTO } from "@/src/lib/konstanta";

export default function Beranda() {
  const { t } = useBahasa();

  return (
    <div className="aplikasi beranda">
      <header className="papan">
        <PilihBahasa />
        <span className="lambangResto">
          <Image src="/assets/brand/Logo.png" alt="" width={1024} height={1024} sizes="(min-width: 900px) 750px, 100vw" priority />
        </span>
        <div>
          <h1>{NAMA_RESTO}</h1>
          <p>{ALAMAT}</p>
        </div>
      </header>
      <main className="petunjuk">
        <section>
          <h2>
            <QrCodeIcon size={28} weight="bold" aria-hidden />
            {t("Scan QR di meja", "Scan the QR on your table")}
          </h2>
          <p>
            {t(
              "Menu terbuka di HP Anda. Pesan dari sana, tanpa mengunduh aplikasi. Jika meja belum aktif, minta pelayan mengaktifkannya.",
              "The menu opens on your phone. Order from there, no app to download. If the table is not active yet, ask a waiter to activate it.",
            )}
          </p>
          <PindaiQr />
        </section>
        <section>
          <h2>{t("Bawa pulang", "Take away")}</h2>
          <p>{t("Minta QR bawa pulang kepada pelayan. Setiap pesanan mendapat QR sendiri.", "Ask a waiter for a take away QR. Each order gets its own.")}</p>
        </section>
        <Link href="/login" className="tombol garis">{t("Masuk sebagai staf", "Staff sign in")}</Link>
      </main>
    </div>
  );
}
