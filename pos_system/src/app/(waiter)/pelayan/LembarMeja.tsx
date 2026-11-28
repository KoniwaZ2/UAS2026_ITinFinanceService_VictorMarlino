"use client";

import { useState } from "react";
import { aktifkanMeja, tutupMeja, ubahPax } from "@/src/app/(waiter)/aksiMeja";
import { Peringatan } from "@/src/components/Formulir";
import Jumlah from "@/src/components/Jumlah";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { MAKS_PAX } from "@/src/lib/konstanta";
import type { MejaPelayan } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import Tautan from "./Tautan";
import { teksPanggilan, teksPesanan, teksTagihan } from "./teks";

export default function LembarMeja({ meja, tutup }: { meja: MejaPelayan; tutup: () => void }) {
  const { t } = useBahasa();
  const [paxBaru, setPaxBaru] = useState(1);
  const [yakin, setYakin] = useState(false);
  const { sibuk, galat, setGalat, jalankan } = useAksi();
  const { no, sesi } = meja;
  const orang = t("jumlah orang", "party size");

  const alasan = sesi
    ? [
        sesi.tagihan > 0 && t(`tagihan ${rupiah(sesi.tagihan)} belum dibayar`, `${rupiah(sesi.tagihan)} is unpaid`),
        sesi.belumDiantar > 0 &&
          t(`${sesi.belumDiantar} pesanan belum diantar`, `${sesi.belumDiantar} ${sesi.belumDiantar === 1 ? "order is" : "orders are"} not served`),
      ]
        .filter(Boolean)
        .join(t(" dan ", " and "))
    : "";

  const akhiri = () =>
    jalankan(
      () => tutupMeja(no),
      () => {
        beriTahu({ id: `Meja ${no} ditutup.`, en: `Table ${no} closed.` });
        tutup();
      },
    );

  return (
    <>
      <Lembar judul={t(`Meja ${no}`, `Table ${no}`)} tutup={sibuk ? undefined : tutup} tutupLabel={t("Kembali", "Back")}>
        {!sesi ? (
          <>
            <p>{t("Meja kosong. QR meja tidak bisa dipakai sampai meja diaktifkan.", "Empty table. Its QR code does not work until you activate it.")}</p>
            <div className="bagianMeja">
              <h3>{t("Jumlah orang", "Party size")}</h3>
              <Jumlah
                nilai={paxBaru}
                untuk={orang}
                minimalTercapai={paxBaru <= 1}
                penuh={paxBaru >= MAKS_PAX}
                kurang={() => setPaxBaru(paxBaru - 1)}
                tambah={() => setPaxBaru(paxBaru + 1)}
              />
            </div>
            <Peringatan kode={galat} />
            <button type="button" className="utama" disabled={sibuk} onClick={() => jalankan(() => aktifkanMeja(no, paxBaru))}>
              {sibuk ? t("Mengaktifkan...", "Activating...") : t("Aktifkan meja", "Activate table")}
            </button>
          </>
        ) : (
          <>
            <section className="bagianMeja">
              <h3>{t("Jumlah orang", "Party size")}</h3>
              <Jumlah
                nilai={sesi.pax}
                untuk={orang}
                minimalTercapai={sibuk || sesi.pax <= Math.max(1, sesi.tamu.length)}
                penuh={sibuk || sesi.pax >= MAKS_PAX}
                kurang={() => jalankan(() => ubahPax(no, sesi.pax - 1))}
                tambah={() => jalankan(() => ubahPax(no, sesi.pax + 1))}
              />
              <p>
                {sesi.tamu.length
                  ? t(`${sesi.tamu.length} dari ${sesi.pax} tamu: ${sesi.tamu.join(", ")}`, `${sesi.tamu.length} of ${sesi.pax} guests: ${sesi.tamu.join(", ")}`)
                  : t("Menunggu tamu", "Waiting for guests")}
              </p>
              <Peringatan kode={yakin ? null : galat} />
            </section>
            <section className="bagianMeja">
              <h3>{t("Ringkasan", "Summary")}</h3>
              {sesi.panggilan && <p className="status" data-status="baru">{teksPanggilan(t, sesi.panggilan, sesi.caraBayar)}</p>}
              <p>
                {sesi.jumlahPesanan
                  ? t(`${sesi.jumlahPesanan} pesanan, ${sesi.belumDiantar} belum diantar`, `${teksPesanan(t, sesi.jumlahPesanan)}, ${sesi.belumDiantar} not served`)
                  : t("Belum ada pesanan.", "No orders yet.")}
              </p>
              <p>{teksTagihan(t, sesi.tagihan)}</p>
            </section>
            <section className="bagianMeja">
              <Tautan key={meja.kodeQr} jalan={`/meja/${meja.kodeQr}`} />
            </section>
            <section className="bagianMeja">
              <button
                type="button"
                className="garis"
                disabled={sibuk || alasan !== ""}
                aria-haspopup="dialog"
                aria-describedby={alasan ? "alasanTutup" : undefined}
                onClick={() => {
                  setGalat(null);
                  setYakin(true);
                }}
              >
                {t("Tutup meja", "Close table")}
              </button>
              {alasan && <p id="alasanTutup" className="redup">{t(`Belum bisa ditutup: ${alasan}.`, `Cannot close yet: ${alasan}.`)}</p>}
            </section>
          </>
        )}
      </Lembar>
      {yakin && sesi && (
        <Lembar judul={t(`Tutup meja ${no}?`, `Close table ${no}?`)} tutup={sibuk ? undefined : () => setYakin(false)} tutupLabel={t("Batal", "Cancel")}>
          <p>{t("Tamu di meja ini keluar dan QR meja tidak bisa dipakai sampai diaktifkan lagi.", "Guests at this table are signed out and its QR code stops working until you activate it again.")}</p>
          <Peringatan kode={galat} />
          <button type="button" className="utama" disabled={sibuk} onClick={akhiri}>
            {sibuk ? t("Menutup...", "Closing...") : t("Ya, tutup meja", "Yes, close table")}
          </button>
        </Lembar>
      )}
    </>
  );
}
