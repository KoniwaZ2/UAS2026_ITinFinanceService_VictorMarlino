"use client";

import { useState, useSyncExternalStore } from "react";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import type { QrisMenunggu } from "@/src/lib/tipe";

function langganDetik(saat: () => void) {
  const jam = setInterval(saat, 1000);
  return () => clearInterval(jam);
}

function useSisaDetik(sampai: string) {
  const sekarang = useSyncExternalStore(
    langganDetik,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
  return sekarang === null ? null : Math.max(0, Math.ceil(Date.parse(sampai) / 1000 - sekarang));
}

export default function Qris({ qris }: { qris: QrisMenunggu }) {
  const { t } = useBahasa();
  const sisa = useSisaDetik(qris.kedaluwarsaPada);
  const [gagal, setGagal] = useState<string | null>(null);
  const [muat, setMuat] = useState(0);
  const habis = sisa === 0;
  const gambarGagal = qris.qrUrl !== null && gagal === qris.qrUrl;

  return (
    <div className="slipQris">
      <div className="kepalaSlip">
        <strong>QRIS</strong>
        {sisa !== null && (
          <span role="timer">
            {habis
              ? t("Waktu habis", "Time is up")
              : `${t("Berlaku", "Valid for")} ${Math.floor(sisa / 60)}:${String(sisa % 60).padStart(2, "0")}`}
          </span>
        )}
      </div>

      <div className="bidangQr">
        {habis ? (
          <p role="status">
            {t("QR sudah kedaluwarsa. Sedang memeriksa pembayaran.", "This QR code has expired. Checking the payment.")}
          </p>
        ) : qris.qrUrl === null ? (
          <p role="status">{t("Gambar QR sedang diambil. Dicoba lagi otomatis.", "Fetching the QR image. Retrying automatically.")}</p>
        ) : gambarGagal ? (
          <div>
            <p role="alert">{t("Gambar QR gagal dimuat.", "The QR image could not be loaded.")}</p>
            <button
              type="button"
              className="garis"
              onClick={() => {
                setGagal(null);
                setMuat(muat + 1);
              }}
            >
              {t("Muat lagi", "Reload image")}
            </button>
          </div>
        ) : (
          // Gambar dari Midtrans, tidak lewat pengoptimal gambar.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={muat}
            src={qris.qrUrl}
            alt={t(`Kode QRIS untuk membayar ${rupiah(qris.jumlah)}`, `QRIS code to pay ${rupiah(qris.jumlah)}`)}
            width={280}
            height={280}
            onError={() => setGagal(qris.qrUrl)}
          />
        )}
      </div>

      <p className="jumlahSlip">
        <span>{t("Jumlah dibayar", "Amount to pay")}</span>
        <strong>{rupiah(qris.jumlah)}</strong>
      </p>
    </div>
  );
}
