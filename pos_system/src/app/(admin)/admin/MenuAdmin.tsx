"use client";

import { CallBellIcon, ChartBarIcon, ForkKnifeIcon, QrCodeIcon, UsersIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBahasa } from "@/src/lib/bahasa";
import { useGeser, useMeluncur } from "@/src/lib/gerak";

export default function MenuAdmin() {
  const { t } = useBahasa();
  const jalur = usePathname();
  const daftar = [
    ["/admin/laporan", t("Laporan", "Reports"), ChartBarIcon],
    ["/admin/menu", "Menu", ForkKnifeIcon],
    ["/admin/qr", t("QR meja", "Table QR"), QrCodeIcon],
    ["/admin/akun", t("Akun", "Accounts"), UsersIcon],
    ["/pelayan", t("Halaman pelayan", "Waiter page"), CallBellIcon],
  ] as const;
  const penanda = useMeluncur<HTMLElement>();
  useGeser(daftar.findIndex(([tujuan]) => jalur.startsWith(tujuan)), ".aplikasi .tataAdmin > main");

  return (
    <nav ref={penanda} className="menuAdmin meluncur" aria-label={t("Menu admin", "Admin menu")}>
      {daftar.map(([tujuan, teks, Ikon]) => (
        <Link key={tujuan} href={tujuan} aria-current={jalur.startsWith(tujuan) ? "page" : undefined}>
          <Ikon size={22} weight="bold" aria-hidden />
          {teks}
        </Link>
      ))}
    </nav>
  );
}
