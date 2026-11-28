"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fokusGalat, IsianSandi, Peringatan } from "@/src/components/Formulir";
import LayarAkun, { KembaliMenu, tautanAkun } from "@/src/components/pelanggan/LayarAkun";
import { useBahasa } from "@/src/lib/bahasa";
import { BATAS } from "@/src/lib/konstanta";
import { useAksi } from "@/src/lib/useAksi";
import { gantiSandi } from "../aksi";

export default function FormSandi({ nama, tujuan }: { nama: string | null; tujuan: string | null }) {
  const { t } = useBahasa();
  const { sibuk, galat, setGalat, jalankan } = useAksi();
  const [tersimpan, setTersimpan] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const diSandi = galat === "sandi_tidak_valid" || galat === "sandi_lemah" || galat === "sandi_sama" ? galat : undefined;
  const diUlang = galat === "sandi_tidak_sama" ? galat : undefined;

  useEffect(() => {
    if (galat) fokusGalat(form.current);
  }, [galat]);

  useLayoutEffect(() => {
    const isi = form.current;
    return () => {
      isi?.reset();
      setTersimpan(false);
      setGalat(null);
    };
  }, [setGalat]);

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    jalankan(
      () => gantiSandi(data),
      () => setTersimpan(true),
    );
  }

  if (!nama) {
    return (
      <LayarAkun judul={t("Tautan tidak berlaku", "This link is not valid")}>
        <p>{t("Minta tautan baru untuk mengganti sandi.", "Request a new link to change your password.")}</p>
        <Link href={tautanAkun("lupa-sandi", tujuan)} className="tombol utama">{t("Minta tautan baru", "Request a new link")}</Link>
        <KembaliMenu tujuan={tujuan} />
      </LayarAkun>
    );
  }

  return (
    <LayarAkun judul={tersimpan ? t("Sandi sudah diganti", "Password changed") : t("Sandi baru", "New password")}>
      {tersimpan ? (
        <>
          <p role="status">{t(`Anda masuk sebagai ${nama}.`, `You are signed in as ${nama}.`)}</p>
          <KembaliMenu tujuan={tujuan} utama />
        </>
      ) : (
        <>
          <p className="redup">{t(`Untuk akun ${nama}.`, `For the account of ${nama}.`)}</p>
          <form ref={form} method="post" className="formulir" noValidate onSubmit={kirim} onChange={() => setGalat(null)}>
            <IsianSandi
              label={t("Sandi baru", "New password")}
              required
              autoComplete="new-password"
              galat={diSandi}
              bantuan={t(`Minimal ${BATAS.sandiMin} karakter.`, `At least ${BATAS.sandiMin} characters.`)}
            />
            <IsianSandi
              label={t("Ulangi sandi baru", "Confirm new password")}
              name="ulang"
              required
              autoComplete="new-password"
              galat={diUlang}
            />
            <Peringatan kode={diSandi || diUlang ? null : galat} />
            <button type="submit" className="utama" disabled={sibuk}>
              {sibuk ? t("Menyimpan...", "Saving...") : t("Simpan sandi baru", "Save new password")}
            </button>
          </form>
        </>
      )}
    </LayarAkun>
  );
}
