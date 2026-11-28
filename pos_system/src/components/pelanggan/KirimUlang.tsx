"use client";

import { useEffect, useState } from "react";
import { kirimUlangVerifikasi } from "@/src/app/pelanggan/aksi";
import { Peringatan } from "@/src/components/Formulir";
import { useBahasa } from "@/src/lib/bahasa";
import { useAksi } from "@/src/lib/useAksi";

// Supabase menolak pengiriman email yang sama dalam 60 detik.
const JEDA = 60;

type Props = { email: string; tujuan: string | null; baruDikirim?: boolean };

export default function KirimUlang({ email, tujuan, baruDikirim = false }: Props) {
  const { t } = useBahasa();
  const [terkirim, setTerkirim] = useState(false);
  const { sibuk, galat, jalankan } = useAksi();
  const [batas, setBatas] = useState(() => (baruDikirim ? Date.now() + JEDA * 1000 : 0));
  const [sisa, setSisa] = useState(baruDikirim ? JEDA : 0);

  const mulaiJeda = () => {
    setBatas(Date.now() + JEDA * 1000);
    setSisa(JEDA);
  };

  // Dihitung dari batas waktu agar tetap tepat bila tab sempat tidak aktif.
  useEffect(() => {
    if (!batas) return;
    const hitung = () => {
      const detik = Math.max(0, Math.ceil((batas - Date.now()) / 1000));
      setSisa(detik);
      if (!detik) clearInterval(jam);
    };
    const jam = setInterval(hitung, 500);
    return () => clearInterval(jam);
  }, [batas]);

  function kirim() {
    const data = new FormData();
    data.set("email", email);
    if (tujuan) data.set("kembali", tujuan);
    setTerkirim(false);
    jalankan(
      () => kirimUlangVerifikasi(data),
      () => {
        setTerkirim(true);
        mulaiJeda();
      },
    );
  }

  return (
    <>
      <button type="button" className="garis" disabled={sibuk || sisa > 0} onClick={kirim}>
        {sibuk
          ? t("Mengirim...", "Sending...")
          : sisa > 0
            ? t(`Kirim ulang dalam ${sisa} detik`, `Resend in ${sisa} ${sisa === 1 ? "second" : "seconds"}`)
            : t("Kirim ulang email verifikasi", "Resend the verification email")}
      </button>
      <p role="status">
        {terkirim &&
          t(
            "Bila akun itu belum terverifikasi, tautan baru sudah dikirim.",
            "If that account is not verified yet, a new link has been sent.",
          )}
      </p>
      <Peringatan kode={galat} />
    </>
  );
}
