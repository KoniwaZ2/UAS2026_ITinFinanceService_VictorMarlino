"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { aman, fokusGalat, Peringatan } from "@/src/components/Formulir";
import LayarAkun, { tautanAkun } from "@/src/components/pelanggan/LayarAkun";
import { useBahasa } from "@/src/lib/bahasa";
import { PESAN_GALAT } from "@/src/lib/pesanGalat";
import type { Hasil } from "@/src/lib/tipe";
import { konfirmasiEmail } from "../aksi";

type Props = { tautan: { token: string; jenis: "email" | "recovery" } | null };

export default function Konfirmasi({ tautan }: Props) {
  const { bahasa, t } = useBahasa();
  const [hasil, kirim, mengirim] = useActionState(
    (sebelum: Hasil | null, formData: FormData) => aman(() => konfirmasiEmail(sebelum, formData)),
    null,
  );
  const form = useRef<HTMLFormElement>(null);
  const galat = hasil && !hasil.ok ? hasil.galat : null;
  const sandi = tautan?.jenis === "recovery";

  useEffect(() => {
    if (hasil && !hasil.ok) fokusGalat(form.current);
  }, [hasil]);

  return (
    <LayarAkun
      judul={
        !tautan
          ? t("Tautan tidak berlaku", "This link is not valid")
          : sandi
            ? t("Buat sandi baru", "Set a new password")
            : t("Verifikasi email", "Verify your email")
      }
    >
      {tautan ? (
        <>
          <p>
            {sandi
              ? t("Tekan tombol di bawah untuk melanjutkan.", "Press the button below to continue.")
              : t("Tekan tombol di bawah untuk mengaktifkan akun Anda.", "Press the button below to activate your account.")}
          </p>
          <form
            ref={form}
            method="post"
            className="formulir"
            onSubmit={(e) => {
              e.preventDefault();
              if (mengirim) return;
              const data = new FormData(e.currentTarget);
              startTransition(() => kirim(data));
            }}
          >
            <input type="hidden" name="token_hash" value={tautan.token} />
            <input type="hidden" name="type" value={tautan.jenis} />
            <Peringatan kode={mengirim ? null : galat} />
            <button type="submit" className="utama" disabled={mengirim}>
              {mengirim ? t("Memeriksa...", "Checking...") : sandi ? t("Lanjutkan", "Continue") : t("Verifikasi email saya", "Verify my email")}
            </button>
          </form>
        </>
      ) : (
        <p>{PESAN_GALAT.tautan_tidak_berlaku[bahasa]}</p>
      )}
      <Link href={tautanAkun("masuk", null)} className="tautan">{t("Ke halaman masuk", "Go to sign in")}</Link>
      <Link href={tautanAkun("lupa-sandi", null)} className="tautan">{t("Minta tautan sandi baru", "Request a new password link")}</Link>
    </LayarAkun>
  );
}
