"use client";

import { CheckIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { keMenu } from "./useLangkah";

const JEDA_KEMBALI = 6000;
const DETIK_KE_BERANDA = 15;

// selesai: sesi sudah ditutup, jadi tidak ada jalan kembali ke menu. jumlah 0 berarti sudah dibayar sebelumnya.
type Props = { jumlah: number; sisa?: number; kodeAmbil?: string | null; selesai?: boolean };

export default function BayarBerhasil({ jumlah, sisa = 0, kodeAmbil, selesai }: Props) {
  const { t } = useBahasa();
  const judul = useRef<HTMLHeadingElement>(null);

  const router = useRouter();
  const [sisaDetik, setSisaDetik] = useState(DETIK_KE_BERANDA);

  useEffect(() => {
    judul.current?.focus();
    if (!selesai) {
      const jadwal = setTimeout(keMenu, JEDA_KEMBALI);
      return () => clearTimeout(jadwal);
    }
    // Dihitung dari tenggat, bukan jumlah detak, agar tetap tepat bila tab sempat di latar belakang.
    const tenggat = Date.now() + DETIK_KE_BERANDA * 1000;
    const jam = setInterval(() => {
      const detik = Math.max(0, Math.ceil((tenggat - Date.now()) / 1000));
      setSisaDetik(detik);
      if (detik === 0) {
        clearInterval(jam);
        router.replace("/");
      }
    }, 250);
    return () => clearInterval(jam);
  }, [selesai, router]);

  return (
    <main id="isi" className="bayarBerhasil">
      <span className="tandaBerhasil">
        <CheckIcon size={48} weight="bold" aria-hidden />
      </span>
      <h2 ref={judul} tabIndex={-1}>{jumlah > 0 ? t("Pembayaran berhasil", "Payment successful") : t("Terima kasih", "Thank you")}</h2>
      {jumlah > 0 && <p className="nilaiBerhasil">{rupiah(jumlah)}</p>}
      <p>
        {kodeAmbil
          ? t("Pesanan berhasil dikirim ke dapur, mohon menunggu", "Order sent to the kitchen, please wait")
          : selesai && jumlah === 0
            ? t("Pembayaran sudah lunas.", "Your payment is complete.")
            : t("Terima kasih.", "Thank you.")}
      </p>
      {kodeAmbil && (
        <p>
          {t("Kode ambil", "Pick up code")} <strong>{kodeAmbil}</strong>
        </p>
      )}
      {sisa > 0 && <p className="alasan">{t(`Masih ada tagihan ${rupiah(sisa)}.`, `${rupiah(sisa)} is still unpaid.`)}</p>}
      {selesai ? (
        <>
          <p className="redup">{t("Pesanan sudah selesai. Untuk memesan lagi, tanya pelayan.", "This order is complete. To order again, ask a waiter.")}</p>
          <p>
            {t(`Kembali ke halaman awal dalam ${sisaDetik} detik`, `Returning to the home page in ${sisaDetik} ${sisaDetik === 1 ? "second" : "seconds"}`)}
          </p>
          <button type="button" className="garis" onClick={() => router.replace("/")}>{t("Ke halaman awal sekarang", "Go to the home page now")}</button>
        </>
      ) : (
        <>
          <button type="button" className="utama" onClick={keMenu}>{t("Kembali ke menu", "Back to the menu")}</button>
          <p className="redup">{t("Menu terbuka sendiri sebentar lagi.", "The menu opens by itself shortly.")}</p>
        </>
      )}
    </main>
  );
}
