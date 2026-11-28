"use client";

import { CreditCardIcon, MoneyIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { batalkanQrisPelanggan, terimaPembayaran } from "@/src/app/(waiter)/aksiMeja";
import { Peringatan } from "@/src/components/Formulir";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import TombolAksi from "@/src/components/TombolAksi";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import type { CaraBayar, DataPelayan, KodeGalat, SasaranSesi } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";

export function TombolTerima({ utama = true, label, terima }: { utama?: boolean; label: string; terima: () => void }) {
  const { t } = useBahasa();
  return (
    <button
      type="button"
      className={utama ? "utama" : "garis"}
      aria-haspopup="dialog"
      aria-label={t(`Terima pembayaran ${label}`, `Take payment, ${label}`)}
      onClick={terima}
    >
      {t("Terima pembayaran", "Take payment")}
    </button>
  );
}

type PropsQris = { jumlah: number; sasaran: SasaranSesi; label: string; lapor: (galat: KodeGalat | null) => void };

export function QrisPelanggan({ jumlah, sasaran, label, lapor }: PropsQris) {
  const { t } = useBahasa();
  return (
    <div className="qrisPelanggan">
      <p>
        {t("QRIS menunggu dibayar pelanggan", "Waiting for the customer's QRIS payment")} <strong>{rupiah(jumlah)}</strong>
      </p>
      <TombolAksi
        className="garis"
        aria-label={t(`Batalkan QRIS ${label}`, `Cancel QRIS, ${label}`)}
        aksi={() => batalkanQrisPelanggan(sasaran)}
        lapor={lapor}
        berhasil={() => beriTahu({ id: `QRIS ${label} dibatalkan.`, en: `QRIS for ${label} cancelled.` })}
        sibukTeks={t("Membatalkan...", "Cancelling...")}
      >
        {t("Batalkan QRIS pelanggan", "Cancel customer's QRIS")}
      </TombolAksi>
    </div>
  );
}

export function cariTagihan(data: DataPelayan, sasaran: SasaranSesi) {
  if ("meja" in sasaran) return data.meja.find((m) => m.no === sasaran.meja)?.sesi;
  return data.bawaPulang.find((b) => b.kodeQr === sasaran.kodeQr);
}

export function LembarBayar({ data, sasaran, tutup }: { data: DataPelayan; sasaran: SasaranSesi; tutup: () => void }) {
  const { t } = useBahasa();
  const sesi = cariTagihan(data, sasaran);
  const tagihan = sesi?.tagihan ?? 0;
  const menunggu = sesi?.qrisMenunggu ?? null;
  const label =
    "meja" in sasaran
      ? t(`Meja ${sasaran.meja}`, `Table ${sasaran.meja}`)
      : `Take away ${data.bawaPulang.find((b) => b.kodeQr === sasaran.kodeQr)?.kodeAmbil ?? ""}`;

  const [pilihan, setPilihan] = useState<CaraBayar | null>(null);
  const cara = pilihan ?? sesi?.caraBayar ?? "tunai";
  const [konfirmasi, setKonfirmasi] = useState<{ cara: CaraBayar; jumlah: number } | null>(null);
  const [galatQris, setGalatQris] = useState<KodeGalat | null>(null);
  const { sibuk, galat, setGalat, jalankan } = useAksi();

  // Jumlah yang dikonfirmasi harus sama dengan tagihan terbaru.
  if (konfirmasi && !sibuk && tagihan > 0 && (konfirmasi.jumlah !== tagihan || menunggu !== null)) {
    setKonfirmasi(null);
    setGalat(menunggu !== null ? "pembayaran_menunggu" : "jumlah_berubah");
  }

  function simpan({ cara, jumlah }: { cara: CaraBayar; jumlah: number }) {
    jalankan(
      () => terimaPembayaran(sasaran, cara, jumlah),
      ({ ditutup }) => {
        beriTahu({
          id: `Pembayaran ${label} diterima, ${rupiah(jumlah)}.${ditutup ? ` ${label} ditutup otomatis.` : ""}`,
          en: `${rupiah(jumlah)} received from ${label}.${ditutup ? ` ${label} closed automatically.` : ""}`,
        });
        tutup();
      },
    );
  }

  const edc = (
    <p className="pesanDapur">
      <strong>{t("Proses di mesin EDC dulu.", "Run the card on the EDC machine first.")}</strong>{" "}
      {t("Tandai diterima setelah transaksi di mesin berhasil.", "Confirm only after the machine approves it.")}
    </p>
  );

  return (
    <Lembar
      judul={konfirmasi ? t("Pembayaran sudah diterima?", "Payment received?") : t("Terima pembayaran", "Take payment")}
      tutup={sibuk ? undefined : tutup}
      tutupLabel={t("Batal", "Cancel")}
    >
      {tagihan === 0 && !sibuk ? (
        <p role="status">{t(`${label} tidak punya tagihan. Tidak ada yang perlu diterima.`, `${label} has nothing unpaid. There is nothing to collect.`)}</p>
      ) : (
        <>
          <p className="nilaiBayar">
            <span>{label}</span>
            <strong>{rupiah(konfirmasi?.jumlah ?? tagihan)}</strong>
          </p>
          <Peringatan kode={galatQris ?? galat} />
          {menunggu !== null ? (
            <>
              <p>{t("Batalkan QRIS dulu bila pelanggan mau membayar tunai atau kartu.", "Cancel the QRIS payment first if the customer wants to pay by cash or card.")}</p>
              <QrisPelanggan jumlah={menunggu} sasaran={sasaran} label={label} lapor={(g) => {
                setGalat(null);
                setGalatQris(g);
              }} />
            </>
          ) : konfirmasi ? (
            <>
              <p>
                {t("Cara bayar:", "Method:")} <strong>{konfirmasi.cara === "tunai" ? t("Tunai", "Cash") : t("Kartu (mesin EDC)", "Card (EDC machine)")}</strong>
              </p>
              {konfirmasi.cara === "kartu" && edc}
              <p>{t("Pembayaran yang sudah ditandai diterima tidak bisa dibatalkan.", "A confirmed payment cannot be undone.")}</p>
              <button type="button" className="utama" disabled={sibuk} onClick={() => simpan(konfirmasi)}>
                {sibuk ? t("Menyimpan...", "Saving...") : t("Ya, sudah diterima", "Yes, received")}
              </button>
              <button type="button" className="garis" disabled={sibuk} onClick={() => setKonfirmasi(null)}>
                {t("Ubah cara bayar", "Change method")}
              </button>
            </>
          ) : (
            <>
              <fieldset className="opsi" aria-label={t("Cara bayar", "Payment method")}>
                <label>
                  <MoneyIcon size={24} aria-hidden />
                  {t("Tunai", "Cash")}
                  <input type="radio" name="caraTerima" checked={cara === "tunai"} onChange={() => setPilihan("tunai")} />
                </label>
                <label>
                  <CreditCardIcon size={24} aria-hidden />
                  {t("Kartu debit atau kredit", "Debit or credit card")}
                  <input type="radio" name="caraTerima" checked={cara === "kartu"} onChange={() => setPilihan("kartu")} />
                </label>
              </fieldset>
              {cara === "kartu" && edc}
              <button
                type="button"
                className="utama"
                onClick={() => {
                  setGalat(null);
                  setGalatQris(null);
                  setKonfirmasi({ cara, jumlah: tagihan });
                }}
              >
                {t("Lanjutkan", "Continue")}
              </button>
            </>
          )}
        </>
      )}
    </Lembar>
  );
}
