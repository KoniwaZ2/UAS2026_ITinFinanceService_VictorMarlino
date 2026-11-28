"use client";

import { useState } from "react";
import { tutupPaksa } from "@/src/app/(waiter)/aksiMeja";
import { Isian, Peringatan } from "@/src/components/Formulir";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { BATAS } from "@/src/lib/konstanta";
import type { DataPelayan, SasaranSesi } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import { cariTagihan } from "./BayarPelayan";

type Props = { data: DataPelayan; sasaran: SasaranSesi; tutup: () => void; selesai: () => void };

export function LembarTutupPaksa({ data, sasaran, tutup, selesai }: Props) {
  const { t } = useBahasa();
  const sesi = cariTagihan(data, sasaran);
  // Disimpan saat dibuka karena kartu take away hilang begitu sesinya tertutup.
  const [kodeAmbil] = useState(() => ("meja" in sasaran ? "" : (data.bawaPulang.find((b) => b.kodeQr === sasaran.kodeQr)?.kodeAmbil ?? "")));
  const label = "meja" in sasaran ? t(`Meja ${sasaran.meja}`, `Table ${sasaran.meja}`) : `Take away ${kodeAmbil}`;
  const [alasan, setAlasan] = useState("");
  const { sibuk, galat, jalankan } = useAksi();

  function kirim(e: React.FormEvent) {
    e.preventDefault();
    jalankan(
      () => tutupPaksa(sasaran, alasan),
      () => {
        beriTahu(
          "meja" in sasaran
            ? { id: `Meja ${sasaran.meja} ditutup paksa.`, en: `Table ${sasaran.meja} force closed.` }
            : { id: `Take away ${kodeAmbil} ditutup paksa.`, en: `Take away ${kodeAmbil} force closed.` },
        );
        selesai();
      },
    );
  }

  return (
    <Lembar judul={t(`Tutup paksa ${label}?`, `Force close ${label}?`)} tutup={sibuk ? undefined : tutup} tutupLabel={t("Batal", "Cancel")}>
      {!sesi && !sibuk ? (
        <>
          <p role="status">{t(`${label} sudah ditutup.`, `${label} is already closed.`)}</p>
          <Peringatan kode={galat} />
        </>
      ) : (
        <form className="formulir" onSubmit={kirim} noValidate>
          {sesi && (
            <ul className="akibat">
              {sesi.qrisMenunggu !== null && (
                <li>
                  {t(
                    `QRIS ${rupiah(sesi.qrisMenunggu)} yang menunggu dibatalkan dulu. Bila ternyata sudah dibayar, tidak jadi ditutup.`,
                    `The pending ${rupiah(sesi.qrisMenunggu)} QRIS payment is cancelled first. If it turns out to be paid, nothing is closed.`,
                  )}
                </li>
              )}
              {sesi.tagihan > 0 && (
                <li>
                  <strong>{t(`Tagihan belum dibayar ${rupiah(sesi.tagihan)}`, `${rupiah(sesi.tagihan)} is unpaid`)}</strong>
                  {t(" dan tidak ditandai lunas.", " and will not be marked as paid.")}
                </li>
              )}
              {sesi.belumDiantar > 0 && (
                <li>
                  {t(
                    `${sesi.belumDiantar} pesanan belum diantar akan hilang dari antrean dapur.`,
                    `${sesi.belumDiantar} unserved ${sesi.belumDiantar === 1 ? "order leaves" : "orders leave"} the kitchen queue.`,
                  )}
                </li>
              )}
              <li>
                {"meja" in sasaran
                  ? t("Tamu keluar dan QR meja tidak bisa dipakai sampai diaktifkan lagi.", "Guests are signed out and the table QR stops working until you activate it again.")
                  : t("Tautan take away ini tidak bisa dipakai lagi.", "This take away link stops working.")}
              </li>
              <li><strong>{t("Tidak bisa dibatalkan.", "This cannot be undone.")}</strong></li>
            </ul>
          )}
          <Isian
            label={t("Alasan", "Reason")}
            bantuan={t("Misalnya tamu pergi atau salah pesan.", "For example, the guest left or ordered by mistake.")}
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            maxLength={BATAS.alasanMaks}
            required
            autoComplete="off"
          />
          <Peringatan kode={galat} />
          <button type="submit" className="utama" disabled={sibuk}>
            {sibuk ? t("Menutup...", "Closing...") : t("Ya, tutup paksa", "Yes, force close")}
          </button>
        </form>
      )}
    </Lembar>
  );
}
