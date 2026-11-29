"use client";

import { useSyncExternalStore } from "react";
import GambarQr from "@/src/components/GambarQr";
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
  const habis = sisa === 0;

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
          <p role="status">{t("Waktu pembayaran sudah habis.", "The payment time has run out.")}</p>
        ) : (
          <div>
            {/* Isinya teks biasa, bukan kode QRIS yang bisa dibayar. */}
            <GambarQr isi={`SIMULASI QRIS - bukan pembayaran asli - ${rupiah(qris.jumlah)}`} label={t("Contoh kode QR", "Sample QR code")} />
            <p>{t("Simulasi. Tidak ada uang yang berpindah.", "Simulation. No money is transferred.")}</p>
          </div>
        )}
      </div>

      <p className="jumlahSlip">
        <span>{t("Jumlah dibayar", "Amount to pay")}</span>
        <strong>{rupiah(qris.jumlah)}</strong>
      </p>
    </div>
  );
}
