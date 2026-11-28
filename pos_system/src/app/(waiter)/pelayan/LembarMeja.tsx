"use client";

import { useState } from "react";
import { aktifkanMeja, tandaiDiantar, tanganiPanggilan, tutupMeja, ubahPax } from "@/src/app/(waiter)/aksiMeja";
import { isiPesanan, labelPesanan } from "@/src/components/bersamaStaf";
import { Peringatan } from "@/src/components/Formulir";
import Jumlah from "@/src/components/Jumlah";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import TombolAksi from "@/src/components/TombolAksi";
import { useBahasa } from "@/src/lib/bahasa";
import { MAKS_PAX } from "@/src/lib/konstanta";
import type { KodeGalat, MejaPelayan, PesananStaf } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import { QrisPelanggan, TombolTerima } from "./BayarPelayan";
import Tautan from "./Tautan";
import { alasanTutup, pesanDiantar, teksCaraBayar, teksPanggilan, teksTagihan } from "./teks";

// tutupPaksa hanya diisi untuk admin.
type Props = { meja: MejaPelayan; pesanan: PesananStaf[]; tutup: () => void; terima: () => void; tutupPaksa?: () => void };

export default function LembarMeja({ meja, pesanan, tutup, terima, tutupPaksa }: Props) {
  const { bahasa, t } = useBahasa();
  const [galatTugas, setGalatTugas] = useState<KodeGalat | null>(null);
  const [paxBaru, setPaxBaru] = useState(1);
  const [yakin, setYakin] = useState(false);
  const { sibuk, galat, setGalat, jalankan } = useAksi();
  const { no, sesi } = meja;
  const orang = t("jumlah orang", "party size");
  const siap = pesanan.find((p) => p.status === "siap");

  const alasan = sesi ? alasanTutup(t, sesi) : [];
  const harusBayar = sesi?.panggilan === "bill" && sesi.tagihan > 0;
  const namaMeja = t(`Meja ${no}`, `Table ${no}`);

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
            <Peringatan kode={galatTugas} />
            {sesi.panggilan && (
              <section className="bagianMeja">
                <h3>{t("Panggilan", "Call")}</h3>
                <p className="status" data-status="baru">{teksPanggilan(t, sesi.panggilan, sesi.caraBayar)}</p>
                {sesi.panggilan === "bill" && <p>{teksCaraBayar(t, sesi.caraBayar)}</p>}
                {harusBayar ? (
                  <p>{t("Panggilan selesai setelah pembayaran diterima.", "The call clears once the payment is taken.")}</p>
                ) : (
                  <TombolAksi
                    className="utama"
                    aksi={() => tanganiPanggilan(no, sesi.panggilan!, sesi.caraBayar)}
                    lapor={setGalatTugas}
                    berhasil={() => beriTahu({ id: `Panggilan meja ${no} ditangani.`, en: `Table ${no} call handled.` })}
                    sibukTeks={t("Menyimpan...", "Saving...")}
                  >
                    {t("Sudah ditangani", "Handled")}
                  </TombolAksi>
                )}
              </section>
            )}
            {(sesi.jumlahPesanan > 0 || sesi.qrisMenunggu !== null) && (
              <section className="bagianMeja">
                <h3>{t("Pembayaran", "Payment")}</h3>
                <p><strong>{teksTagihan(t, sesi.tagihan)}</strong></p>
                {sesi.qrisMenunggu !== null && <QrisPelanggan jumlah={sesi.qrisMenunggu} sasaran={{ meja: no }} label={namaMeja} lapor={setGalatTugas} />}
                {sesi.tagihan > 0 && (
                  <TombolTerima utama={harusBayar || (!sesi.panggilan && !siap)} label={namaMeja} terima={terima} />
                )}
              </section>
            )}
            <section className="bagianMeja">
              <h3>{t("Pesanan", "Orders")}</h3>
              {pesanan.length === 0 && <p className="redup">{t("Belum ada pesanan.", "No orders yet.")}</p>}
              <ul className="rincian">
                {pesanan.map((p) => {
                  const label = labelPesanan(p);
                  return (
                    <li key={p.id}>
                      <div>
                        <span>#{p.nomor}, {p.atasNama}</span>
                        <small>{isiPesanan(p, bahasa)}</small>
                      </div>
                      {p.status === "siap" ? (
                        <TombolAksi
                          className={!sesi.panggilan && p.id === siap?.id ? "utama" : "garis"}
                          aria-label={t(`Tandai diantar pesanan #${p.nomor}`, `Mark order #${p.nomor} served`)}
                          aksi={() => tandaiDiantar(p.id)}
                          lapor={setGalatTugas}
                          berhasil={({ ditutup }) => beriTahu(pesanDiantar(p, ditutup))}
                          sibukTeks={t("Menyimpan...", "Saving...")}
                        >
                          {t("Tandai diantar", "Mark served")}
                        </TombolAksi>
                      ) : (
                        <span className="status" data-status={label.gaya}>{t(label.id, label.en)}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              {sesi.jumlahPesanan > 0 && sesi.belumDiantar === 0 && (
                <p>{t("Semua sudah diantar. Tanyakan bayar atau pesan lagi.", "All served. Ask: pay now or order more?")}</p>
              )}
            </section>
            <section className="bagianMeja">
              <Tautan key={meja.kodeQr} jalan={`/meja/${meja.kodeQr}`} />
            </section>
            <section className="bagianMeja">
              <button
                type="button"
                className="garis"
                disabled={sibuk || alasan.length > 0}
                aria-haspopup="dialog"
                aria-describedby={alasan.length ? "alasanTutup" : undefined}
                onClick={() => {
                  setGalat(null);
                  setYakin(true);
                }}
              >
                {t("Tutup meja", "Close table")}
              </button>
              {alasan.length > 0 && (
                <p id="alasanTutup" className="redup">{t("Belum bisa ditutup", "Cannot close yet")}: {alasan.join(", ")}.</p>
              )}
              {tutupPaksa && (
                <button type="button" className="garis" disabled={sibuk} aria-haspopup="dialog" onClick={tutupPaksa}>
                  {t("Tutup paksa", "Force close")}
                </button>
              )}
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
