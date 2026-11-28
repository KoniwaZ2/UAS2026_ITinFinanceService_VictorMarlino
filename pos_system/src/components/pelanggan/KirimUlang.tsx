"use client";

import { useState } from "react";
import { kirimUlangVerifikasi } from "@/src/app/pelanggan/aksi";
import { Peringatan } from "@/src/components/Formulir";
import { useBahasa } from "@/src/lib/bahasa";
import { useAksi } from "@/src/lib/useAksi";

export default function KirimUlang({ email, tujuan }: { email: string; tujuan: string | null }) {
  const { t } = useBahasa();
  const [terkirim, setTerkirim] = useState(false);
  const { sibuk, galat, jalankan } = useAksi();

  function kirim() {
    const data = new FormData();
    data.set("email", email);
    if (tujuan) data.set("kembali", tujuan);
    setTerkirim(false);
    jalankan(() => kirimUlangVerifikasi(data), () => setTerkirim(true));
  }

  return (
    <>
      <button type="button" className="garis" disabled={sibuk} onClick={kirim}>
        {sibuk ? t("Mengirim...", "Sending...") : t("Kirim ulang email verifikasi", "Resend the verification email")}
      </button>
      <p role="status">
        {terkirim &&
          t(
            "Bila akun itu belum terverifikasi, tautan baru sudah dikirim. Tunggu satu menit sebelum meminta lagi.",
            "If that account is not verified yet, a new link has been sent. Wait a minute before asking again.",
          )}
      </p>
      <Peringatan kode={galat} />
    </>
  );
}
