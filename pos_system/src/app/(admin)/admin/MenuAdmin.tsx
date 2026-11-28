"use client";

import { CallBellIcon, ForkKnifeIcon, UsersIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBahasa } from "@/src/lib/bahasa";

export default function MenuAdmin() {
  const { t } = useBahasa();
  const jalur = usePathname();
  const daftar = [
    ["/admin/menu", "Menu", ForkKnifeIcon],
    ["/admin/akun", t("Akun", "Accounts"), UsersIcon],
    ["/pelayan", t("Halaman pelayan", "Waiter page"), CallBellIcon],
  ] as const;

  return (
    <nav className="menuAdmin" aria-label={t("Menu admin", "Admin menu")}>
      {daftar.map(([tujuan, teks, Ikon]) => (
        <Link key={tujuan} href={tujuan} aria-current={jalur.startsWith(tujuan) ? "page" : undefined}>
          <Ikon size={22} weight="bold" aria-hidden />
          {teks}
        </Link>
      ))}
    </nav>
  );
}
