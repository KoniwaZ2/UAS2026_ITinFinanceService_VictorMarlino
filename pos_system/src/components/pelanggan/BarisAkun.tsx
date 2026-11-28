"use client";

import { SignOutIcon, UserCircleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import Lembar from "@/src/components/Lembar";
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

export function IkonAkun({ jalur, nama }: { jalur: Jalur; nama: string | null }) {
  const { t } = useBahasa();
  const [buka, setBuka] = useState(false);
  const ikon = <UserCircleIcon size={22} weight={nama ? "fill" : "bold"} aria-hidden />;

  if (!nama) {
    return (
      <Link href={tautanAkun("masuk", alamatMenu(jalur))} className="tombol garis ikon" aria-label={t("Masuk atau daftar", "Sign in or register")}>
        {ikon}
      </Link>
    );
  }
  return (
    <>
      <button type="button" className="garis ikon" aria-haspopup="dialog" aria-label={t(`Akun ${nama}`, `${nama}'s account`)} onClick={() => setBuka(true)}>
        {ikon}
      </button>
      {buka && (
        <Lembar judul={t("Akun", "Account")} tutup={() => setBuka(false)}>
          <AkunMasuk nama={nama} />
        </Lembar>
      )}
    </>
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
