"use client";

import { SignOutIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { keluarPelanggan } from "@/src/app/pelanggan/aksi";
import { useBahasa } from "@/src/lib/bahasa";
import type { Jalur } from "@/src/lib/tipe";
import { tautanAkun } from "./LayarAkun";

const alamatMenu = ({ jenis, kode }: Jalur) => `/${jenis === "dine_in" ? "meja" : "bawa-pulang"}/${kode}`;

function TombolKeluar() {
  const { t } = useBahasa();
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="garis ikon" disabled={pending}>
      <SignOutIcon size={18} weight="bold" aria-hidden />
      {pending ? t("Keluar...", "Signing out...") : t("Keluar", "Sign out")}
    </button>
  );
}

export function AkunMasuk({ nama }: { nama: string }) {
  const { t } = useBahasa();
  return (
    <div className="barisAkun">
      <p>
        {t("Masuk sebagai ", "Signed in as ")}
        <strong>{nama}</strong>
      </p>
      <form action={keluarPelanggan}>
        <TombolKeluar />
      </form>
    </div>
  );
}

export default function BarisAkun({ jalur, nama }: { jalur: Jalur; nama: string | null }) {
  const { t } = useBahasa();
  if (nama) return <AkunMasuk nama={nama} />;
  return (
    <p className="barisAkun">
      <Link href={tautanAkun("masuk", alamatMenu(jalur))} className="tautan">{t("Masuk / Daftar", "Sign in / Register")}</Link>
    </p>
  );
}

export function PilihanAkun({ jalur }: { jalur: Jalur }) {
  const { t } = useBahasa();
  const alamat = alamatMenu(jalur);
  return (
    <div className="pilihanAkun">
      <p>{t("atau pakai akun, tanpa mengetik nama", "or use an account, no need to type your name")}</p>
      <div>
        <Link href={tautanAkun("masuk", alamat)} className="tombol garis">{t("Masuk", "Sign in")}</Link>
        <Link href={tautanAkun("daftar", alamat)} className="tombol garis">{t("Daftar", "Register")}</Link>
      </div>
    </div>
  );
}
