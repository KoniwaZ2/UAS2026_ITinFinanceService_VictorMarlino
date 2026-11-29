"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import { aman, fokusGalat, Isian, IsianSandi, Peringatan } from "@/src/components/Formulir";
import LayarAkun from "@/src/components/pelanggan/LayarAkun";
import { useBahasa } from "@/src/lib/bahasa";
import type { Hasil } from "@/src/lib/tipe";
import { masuk } from "./aksi";

export default function FormMasuk() {
  const { t } = useBahasa();
  const [hasil, kirim, mengirim] = useActionState(
    (sebelum: Hasil | null, formData: FormData) => aman(() => masuk(sebelum, formData)),
    null,
  );
  const [pengguna, setPengguna] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const galat = hasil && !hasil.ok ? hasil.galat : null;

  useEffect(() => {
    if (hasil && !hasil.ok) fokusGalat(form.current);
  }, [hasil]);

  // Halaman disimpan saat berpindah (Activity); isian tidak boleh tertinggal di perangkat bersama.
  useLayoutEffect(() => {
    const isi = form.current;
    return () => {
      isi?.reset();
      setPengguna("");
    };
  }, []);

  return (
    <LayarAkun judul={t("Masuk staf", "Staff sign in")}>
      <p className="redup">{t("Untuk admin, pelayan, dan dapur.", "For admins, waiters and kitchen staff.")}</p>
      {/* method="post": sandi tidak masuk URL bila tombol ditekan sebelum skrip siap. */}
      <form
        ref={form}
        method="post"
        className="formulir"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (mengirim) return;
          const data = new FormData(e.currentTarget);
          startTransition(() => kirim(data));
        }}
      >
        <Peringatan kode={mengirim ? null : galat} />
        <Isian
          label={t("Nama pengguna", "Username")}
          name="pengguna"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={pengguna}
          onChange={(e) => setPengguna(e.target.value)}
        />
        <IsianSandi label={t("Sandi", "Password")} autoComplete="current-password" />
        <button type="submit" className="utama" disabled={mengirim}>
          {mengirim ? t("Memeriksa...", "Checking...") : t("Masuk", "Sign in")}
        </button>
      </form>
      <Link href="/" className="tautan">{t("Kembali ke beranda", "Back to the home page")}</Link>
    </LayarAkun>
  );
}
