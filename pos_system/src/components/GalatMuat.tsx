"use client";

import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { useBahasa } from "@/src/lib/bahasa";

export default function GalatMuat({ ulang }: { ulang: () => void }) {
  const { t } = useBahasa();
  return (
    <div className="galatMuat" role="alert">
      <h2>{t("Halaman gagal dimuat", "This page failed to load")}</h2>
      <p>{t("Periksa koneksi internet, lalu coba lagi.", "Check your internet connection, then try again.")}</p>
      <button type="button" className="utama ikon" onClick={ulang}>
        <ArrowClockwiseIcon size={20} weight="bold" aria-hidden />
        {t("Coba lagi", "Try again")}
      </button>
    </div>
  );
}
