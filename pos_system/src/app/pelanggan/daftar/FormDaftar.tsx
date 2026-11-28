"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fokusGalat, Isian, IsianSandi, Peringatan } from "@/src/components/Formulir";
import { AkunMasuk } from "@/src/components/pelanggan/BarisAkun";
import KirimUlang from "@/src/components/pelanggan/KirimUlang";
import LayarAkun, { KembaliMenu, tautanAkun } from "@/src/components/pelanggan/LayarAkun";
import { useBahasa } from "@/src/lib/bahasa";
import { BATAS } from "@/src/lib/konstanta";
import type { KodeGalat } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import { daftarPelanggan } from "../aksi";

const ISIAN: Partial<Record<KodeGalat, "email" | "nama" | "telepon" | "sandi" | "ulang">> = {
  email_tidak_valid: "email",
  email_staf: "email",
  nama_wajib: "nama",
  nama_terlalu_panjang: "nama",
  telepon_tidak_valid: "telepon",
  sandi_tidak_valid: "sandi",
  sandi_lemah: "sandi",
  sandi_tidak_sama: "ulang",
};

export default function FormDaftar({ tujuan, nama }: { tujuan: string | null; nama: string | null }) {
  const { t } = useBahasa();
  const { sibuk, galat, setGalat, jalankan } = useAksi();
  const [terkirim, setTerkirim] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const letak = galat ? ISIAN[galat] : undefined;
  const galatDi = (isian: typeof letak) => (isian === letak ? (galat ?? undefined) : undefined);

  useEffect(() => {
    if (galat) fokusGalat(form.current);
  }, [galat]);

  // Halaman disimpan saat berpindah (Activity); isian tidak boleh tertinggal di perangkat bersama.
  useLayoutEffect(() => {
    const isi = form.current;
    return () => {
      isi?.reset();
      setTerkirim(null);
      setGalat(null);
    };
  }, [nama, setGalat]);

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    jalankan(
      () => daftarPelanggan(data),
      () => setTerkirim(String(data.get("email")).trim()),
    );
  }

  if (nama) {
    return (
      <LayarAkun judul={t("Anda sudah masuk", "You are signed in")}>
        <AkunMasuk nama={nama} />
        <KembaliMenu tujuan={tujuan} utama />
      </LayarAkun>
    );
  }

  if (terkirim) {
    return (
      <LayarAkun judul={t("Periksa email Anda", "Check your email")}>
        <p role="status">
          {t(
            `Bila ${terkirim} belum terdaftar, tautan verifikasi sudah dikirim ke sana. Periksa juga folder spam.`,
            `If ${terkirim} is not registered yet, a verification link has been sent there. Check your spam folder too.`,
          )}
        </p>
        <p>
          {t(
            "Buka email itu, lalu kembali ke menu ini dan masuk. Sementara itu Anda tetap bisa memesan dengan mengetik nama.",
            "Open that email, then come back to this menu and sign in. Meanwhile you can still order by typing your name.",
          )}
        </p>
        <KembaliMenu tujuan={tujuan} utama />
        <Link href={tautanAkun("masuk", tujuan)} className="tautan">{t("Ke halaman masuk", "Go to sign in")}</Link>
        <KirimUlang email={terkirim} tujuan={tujuan} baruDikirim />
      </LayarAkun>
    );
  }

  return (
    <LayarAkun judul={t("Buat akun", "Create an account")}>
      <p className="redup">
        {t(
          "Dengan akun, Anda bergabung ke meja tanpa mengetik nama. Akun tidak wajib untuk memesan.",
          "With an account you join a table without typing your name. You do not need one to order.",
        )}
      </p>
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
          galat={galatDi("email")}
        />
        <Isian
          label={t("Nama", "Name")}
          name="nama"
          required
          autoComplete="name"
          maxLength={BATAS.namaPelanggan}
          galat={galatDi("nama")}
          bantuan={t(
            `Nama ini tampil di meja, paling banyak ${BATAS.namaTamu} karakter pertama.`,
            `Shown at your table, up to the first ${BATAS.namaTamu} characters.`,
          )}
        />
        <Isian
          label={t("Nomor HP", "Phone number")}
          name="telepon"
          type="tel"
          required
          autoComplete="tel"
          maxLength={BATAS.telepon}
          galat={galatDi("telepon")}
        />
        <IsianSandi
          label={t("Sandi", "Password")}
          required
          autoComplete="new-password"
          galat={galatDi("sandi")}
          bantuan={t(`Minimal ${BATAS.sandiMin} karakter.`, `At least ${BATAS.sandiMin} characters.`)}
        />
        <IsianSandi
          label={t("Ulangi sandi", "Confirm password")}
          name="ulang"
          required
          autoComplete="new-password"
          galat={galatDi("ulang")}
        />
        <Peringatan kode={letak ? null : galat} />
        <button type="submit" className="utama" disabled={sibuk}>
          {sibuk ? t("Mendaftarkan...", "Registering...") : t("Daftar", "Register")}
        </button>
      </form>
      <Link href={tautanAkun("masuk", tujuan)} className="tautan">{t("Sudah punya akun? Masuk", "Have an account? Sign in")}</Link>
      <KembaliMenu tujuan={tujuan} />
    </LayarAkun>
  );
}
