"use client";

import { SignOutIcon } from "@phosphor-icons/react";
import { useFormStatus } from "react-dom";
import { keluar } from "@/src/app/login/aksi";
import { useBahasa } from "@/src/lib/bahasa";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import { Kerangka } from "./Kerangka";
import PilihBahasa from "./PilihBahasa";

function TombolKeluar() {
  const { t } = useBahasa();
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="tombol garis" disabled={pending}>
      <SignOutIcon size={18} weight="bold" aria-hidden />
      {pending ? t("Keluar...", "Signing out...") : t("Keluar", "Sign out")}
    </button>
  );
}

// Tanpa nama berarti sesi masih diperiksa.
export default function KepalaStaf({ nama }: { nama?: string }) {
  const { t } = useBahasa();
  return (
    <>
      <a href="#isi" className="lompat">{t("Lompat ke isi", "Skip to content")}</a>
      <header className="kepala">
        <p className="merek">{NAMA_RESTO}</p>
        <div className="kepalaAksi">
          <p className="namaStaf">
            {nama ? (
              <>
                <span className="sr-only">{t("Masuk sebagai ", "Signed in as ")}</span>
                {nama}
              </>
            ) : (
              <Kerangka />
            )}
          </p>
          <PilihBahasa ringkas />
          <form action={keluar}>
            <TombolKeluar />
          </form>
        </div>
      </header>
    </>
  );
}
