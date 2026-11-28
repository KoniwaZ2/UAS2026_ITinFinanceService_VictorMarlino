"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fokusGalat, Isian, Peringatan } from "@/src/components/Formulir";
import LayarAkun, { KembaliMenu, tautanAkun } from "@/src/components/pelanggan/LayarAkun";
import { useBahasa } from "@/src/lib/bahasa";
import { BATAS } from "@/src/lib/konstanta";
import { useAksi } from "@/src/lib/useAksi";
import { lupaSandi } from "../aksi";

export default function FormLupa({ tujuan }: { tujuan: string | null }) {
  const { t } = useBahasa();
  const { sibuk, galat, setGalat, jalankan } = useAksi();
  const [terkirim, setTerkirim] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const diIsian = galat === "email_tidak_valid" || galat === "email_staf" ? galat : undefined;

  useEffect(() => {
    if (galat) fokusGalat(form.current);
  }, [galat]);

  useLayoutEffect(() => {
    const isi = form.current;
    return () => {
      isi?.reset();
      setTerkirim(false);
      setGalat(null);
    };
  }, [setGalat]);

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    jalankan(
      () => lupaSandi(data),
      () => setTerkirim(true),
    );
  }

  return (
    <LayarAkun judul={t("Lupa sandi", "Forgot password")}>
      {terkirim ? (
        <p role="status">
          {t(
            "Bila email itu terdaftar, tautan untuk membuat sandi baru sudah dikirim. Periksa juga folder spam, atau coba lagi beberapa menit lagi.",
            "If that email is registered, a link to set a new password has been sent. Check your spam folder, or try again in a few minutes.",
          )}
        </p>
      ) : (
        <>
          <p className="redup">{t("Kami kirim tautan ke email akun Anda.", "We will email a link to your account address.")}</p>
          <form ref={form} method="post" className="formulir" noValidate onSubmit={kirim} onChange={() => setGalat(null)}>
            <input type="hidden" name="kembali" value={tujuan ?? ""} />
            <Isian
              label="Email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={BATAS.email}
              galat={diIsian}
            />
            <Peringatan kode={diIsian ? null : galat} />
            <button type="submit" className="utama" disabled={sibuk}>
              {sibuk ? t("Mengirim...", "Sending...") : t("Kirim tautan", "Send the link")}
            </button>
          </form>
        </>
      )}
      <Link href={tautanAkun("masuk", tujuan)} className="tautan">{t("Ke halaman masuk", "Go to sign in")}</Link>
      <KembaliMenu tujuan={tujuan} />
    </LayarAkun>
  );
}
