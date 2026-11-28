"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import { aman, fokusGalat, Isian, IsianSandi, Peringatan } from "@/src/components/Formulir";
import { AkunMasuk } from "@/src/components/pelanggan/BarisAkun";
import PindaiQr from "@/src/components/PindaiQr";
import KirimUlang from "@/src/components/pelanggan/KirimUlang";
import LayarAkun, { KembaliMenu, tautanAkun } from "@/src/components/pelanggan/LayarAkun";
import { useBahasa } from "@/src/lib/bahasa";
import { BATAS } from "@/src/lib/konstanta";
import type { Hasil } from "@/src/lib/tipe";
import { masukPelanggan } from "../aksi";

export default function FormMasuk({ tujuan, nama }: { tujuan: string | null; nama: string | null }) {
  const { t } = useBahasa();
  const [hasil, kirim, mengirim] = useActionState(
    (sebelum: Hasil | null, formData: FormData) => aman(() => masukPelanggan(sebelum, formData)),
    null,
  );
  const [email, setEmail] = useState("");
  const [dikirim, setDikirim] = useState("");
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
      setEmail("");
      setDikirim("");
    };
  }, [nama]);

  if (nama) {
    return (
      <LayarAkun judul={t("Anda sudah masuk", "You are signed in")}>
        <AkunMasuk nama={nama} />
        <KembaliMenu tujuan={tujuan} utama />
        <PindaiQr />
      </LayarAkun>
    );
  }

  return (
    <LayarAkun judul={t("Masuk pelanggan", "Customer sign in")}>
      <p className="redup">{t("Akun tidak wajib untuk memesan.", "You do not need an account to order.")}</p>
      <form
        ref={form}
        method="post"
        className="formulir"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (mengirim) return;
          const data = new FormData(e.currentTarget);
          setDikirim(email);
          startTransition(() => kirim(data));
        }}
      >
        <Peringatan kode={mengirim ? null : galat} />
        <input type="hidden" name="kembali" value={tujuan ?? ""} />
        <Isian
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={BATAS.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <IsianSandi label={t("Sandi", "Password")} autoComplete="current-password" />
        <button type="submit" className="utama" disabled={mengirim}>
          {mengirim ? t("Memeriksa...", "Checking...") : t("Masuk", "Sign in")}
        </button>
      </form>
      {!mengirim && galat === "email_belum_diverifikasi" && <KirimUlang email={dikirim} tujuan={tujuan} />}
      <p className="tautanAkun">
        <Link href={tautanAkun("daftar", tujuan)} className="tautan">{t("Buat akun baru", "Create an account")}</Link>
        <Link href={tautanAkun("lupa-sandi", tujuan)} className="tautan">{t("Lupa sandi?", "Forgot password?")}</Link>
      </p>
      <KembaliMenu tujuan={tujuan} />
    </LayarAkun>
  );
}
