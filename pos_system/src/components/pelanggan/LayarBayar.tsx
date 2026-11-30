"use client";

import { CaretDownIcon, CaretUpIcon, CashRegisterIcon, CreditCardIcon, MoneyIcon, QrCodeIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { batalkanQris, bayarDiKasir, konfirmasiBayar, mulaiQris } from "@/src/app/meja/aksi";
import { Peringatan } from "@/src/components/Formulir";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { useMeluncur } from "@/src/lib/gerak";
import { ALAMAT, NAMA_RESTO } from "@/src/lib/konstanta";
import type { CaraBayar, Jalur } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import BayarBerhasil from "./BayarBerhasil";
import { type DataBergabung, namaMenu } from "./bersama";
import KepalaLayar from "./KepalaLayar";
import Qris from "./Qris";

type Props = {
  data: DataBergabung;
  jalur: Jalur;
  judul: React.Ref<HTMLHeadingElement>;
  // Terisi bila pembayaran masuk selagi layar ini terbuka.
  berhasil: { jumlah: number } | null;
};

function PilihanCara({ cara, pilih, terkunci }: { cara: CaraBayar; pilih: (c: CaraBayar) => void; terkunci: boolean }) {
  const { t } = useBahasa();
  return (
    <fieldset className="opsi" disabled={terkunci} aria-label={t("Cara bayar di kasir", "How to pay at the cashier")}>
      <label>
        <MoneyIcon size={24} aria-hidden />
        {t("Tunai", "Cash")}
        <input type="radio" name="cara" checked={cara === "tunai"} onChange={() => pilih("tunai")} />
      </label>
      <label>
        <CreditCardIcon size={24} aria-hidden />
        {t("Kartu debit atau kredit", "Debit or credit card")}
        <input type="radio" name="cara" checked={cara === "kartu"} onChange={() => pilih("kartu")} />
      </label>
    </fieldset>
  );
}

export default function LayarBayar({ data, jalur, judul, berhasil }: Props) {
  const { bahasa, t } = useBahasa();
  const [metode, setMetode] = useState<"online" | "kasir">(data.panggilan === "bill" ? "kasir" : "online");
  const [cara, setCara] = useState<CaraBayar>(data.caraBayar ?? "tunai");
  const [rinci, setRinci] = useState(false);
  const [ganti, setGanti] = useState(false);
  const [dibatalkan, setDibatalkan] = useState(false);
  const { sibuk, galat, setGalat, jalankan } = useAksi();
  const [aksi, setAksi] = useState<"qris" | "bayar" | "batal" | "panggil">("qris");
  const penandaMetode = useMeluncur<HTMLDivElement>();

  const dinein = jalur.jenis === "dine_in";
  const dipanggil = data.panggilan === "bill" && data.caraBayar === cara;
  const online = metode === "online";
  const belumLunas = data.pesanan.filter((p) => !p.lunas);
  const menunggu = data.tagihan > 0 ? data.qris : null;

  const adaQris = Boolean(menunggu);
  const [qrisLalu, setQrisLalu] = useState(adaQris);
  const [berakhir, setBerakhir] = useState(false);
  if (qrisLalu !== adaQris) {
    setQrisLalu(adaQris);
    setBerakhir(!adaQris);
    setGanti(false);
    if (adaQris) setDibatalkan(false);
  }

  function bayarOnline() {
    setAksi("qris");
    setBerakhir(false);
    jalankan(() => mulaiQris(jalur));
  }

  function sudahBayar() {
    setAksi("bayar");
    // Agar layar tidak menampilkan "QR tidak berlaku" setelah lunas.
    setDibatalkan(true);
    jalankan(async () => {
      const hasil = await konfirmasiBayar(jalur);
      if (!hasil.ok) setDibatalkan(false);
      return hasil;
    });
  }

  function batalkan() {
    setAksi("batal");
    setDibatalkan(true);
    jalankan(
      async () => {
        const hasil = await batalkanQris(jalur);
        if (!hasil.ok) setDibatalkan(false);
        return hasil;
      },
      () => beriTahu({ id: "Pembayaran QRIS dibatalkan.", en: "QRIS payment cancelled." }),
    );
  }

  function panggil() {
    setAksi("panggil");
    jalankan(
      () => bayarDiKasir(jalur, cara),
      () => {
        setMetode("kasir");
        setGanti(false);
        beriTahu({ id: "Pelayan sudah dipanggil untuk pembayaran.", en: "A waiter has been called for payment." });
      },
    );
  }

  const kepala = <KepalaLayar judul={t("Pembayaran", "Payment")} ref={judul} />;

  if (berhasil) {
    return (
      <div className="kolom layarLanjut layarBayar">
        {kepala}
        <BayarBerhasil jumlah={berhasil.jumlah} sisa={data.tagihan} kodeAmbil={dinein ? null : data.kodeAmbil} />
      </div>
    );
  }

  const asalPesanan = (
    <section className="blok">
      <h2>{t("Anda memesan dari", "You ordered from")}</h2>
      <p>{NAMA_RESTO}, {dinein ? t(`Meja ${data.meja}`, `Table ${data.meja}`) : data.kodeAmbil}</p>
      <p className="redup">{ALAMAT}</p>
    </section>
  );

  if (menunggu) {
    return (
      <div className="kolom layarLanjut layarBayar">
        {kepala}
        <main id="isi">
          <section className="tungguQris">
            <h2>{t("Selesaikan pembayaran", "Complete your payment")}</h2>
            <Qris qris={menunggu} />
            <p role="status">
              <strong>{t("Menunggu pembayaran.", "Waiting for payment.")}</strong>{" "}
              {t("Tekan Saya sudah bayar sebelum waktunya habis.", "Press I have paid before the time runs out.")}
            </p>
            {menunggu.jumlah !== data.tagihan && (
              <p className="alasan">
                {t(
                  `Tagihan sekarang ${rupiah(data.tagihan)}, sedangkan QR ini untuk ${rupiah(menunggu.jumlah)}. Sisanya dibayar sesudahnya, atau batalkan lalu buat QR baru.`,
                  `The bill is now ${rupiah(data.tagihan)} but this QR code covers ${rupiah(menunggu.jumlah)}. Pay the rest afterwards, or cancel and create a new one.`,
                )}
              </p>
            )}
            {dinein && <p className="redup">{t("QR ini untuk tagihan satu meja.", "This QR code covers the table's shared bill.")}</p>}
            {!dinein && (
              <p>
                {t("Kode ambil", "Pick up code")} <strong>{data.kodeAmbil}</strong>
              </p>
            )}
            {!ganti && <Peringatan kode={galat} />}
          </section>
        </main>

        <div className="panelBayar">
          <button type="button" className="utama lebar" disabled={sibuk} onClick={sudahBayar}>
            {sibuk && aksi === "bayar" ? t("Memeriksa...", "Checking...") : t("Saya sudah bayar", "I have paid")}
          </button>
          <div className="duaAksi">
            <button type="button" className="garis" disabled={sibuk} onClick={batalkan}>
              {sibuk && aksi === "batal" ? t("Membatalkan...", "Cancelling...") : t("Batalkan QRIS", "Cancel QRIS")}
            </button>
            <button
              type="button"
              className="garis"
              aria-haspopup="dialog"
              disabled={sibuk}
              onClick={() => {
                setGalat(null);
                setGanti(true);
              }}
            >
              {t("Bayar di kasir saja", "Pay at the cashier")}
            </button>
          </div>
        </div>

        {ganti && (
          <Lembar judul={t("Bayar di kasir", "Pay at the cashier")} tutup={sibuk ? undefined : () => setGanti(false)} tutupLabel={t("Batal", "Cancel")}>
            <p>{t("QR ini dibatalkan, lalu pelayan dipanggil.", "This QR code is cancelled and a waiter is called.")}</p>
            <PilihanCara cara={cara} pilih={setCara} terkunci={sibuk} />
            <Peringatan kode={galat} />
            <button type="button" className="utama" disabled={sibuk} onClick={panggil}>
              {sibuk ? t("Memanggil...", "Calling...") : t("Panggil pelayan", "Call waiter")}
            </button>
          </Lembar>
        )}
      </div>
    );
  }

  return (
    <div className="kolom layarLanjut layarBayar">
      {kepala}
      <main id="isi">
        {asalPesanan}

        {data.tagihan === 0 ? (
          <p className="blok" role="status">
            {data.pesanan.length ? t("Sudah lunas. Terima kasih.", "Paid. Thank you.") : t("Belum ada tagihan.", "Nothing to pay yet.")}
          </p>
        ) : (
          <>
            {berakhir && !dibatalkan && data.panggilan !== "bill" && (
              <p className="alasan pesanQris" role="status">
                {t("QR tadi sudah tidak berlaku. Pilih cara bayar lagi.", "That QR code is no longer valid. Choose how to pay again.")}
              </p>
            )}

            <section className="blok">
              <h2>{t("Metode pembayaran", "Payment method")}</h2>
              <div ref={penandaMetode} className="metode meluncur">
                <button
                  type="button"
                  aria-pressed={online}
                  disabled={sibuk}
                  onClick={() => {
                    setGalat(null);
                    setMetode("online");
                  }}
                >
                  <span><QrCodeIcon size={24} aria-hidden /></span>
                  {t("Pembayaran online (QRIS)", "Online payment (QRIS)")}
                </button>
                <button
                  type="button"
                  aria-pressed={!online}
                  disabled={sibuk}
                  onClick={() => {
                    setGalat(null);
                    setMetode("kasir");
                  }}
                >
                  <span><CashRegisterIcon size={24} aria-hidden /></span>
                  {t("Bayar di kasir", "Pay at the cashier")}
                </button>
              </div>
            </section>

            <section className="blok">
              {online ? (
                <>
                  <h2 className="denganIkon">
                    <QrCodeIcon size={24} aria-hidden />
                    QRIS
                  </h2>
                  <p>{t("Simulasi pembayaran. Setelah menekan Bayar, tekan Saya sudah bayar untuk melunasi.", "Simulated payment. After pressing Pay, press I have paid to settle the bill.")}</p>
                </>
              ) : (
                <>
                  <h2 className="denganIkon">
                    <CashRegisterIcon size={24} aria-hidden />
                    {t("Bayar di kasir", "Pay at the cashier")}
                  </h2>
                  <PilihanCara
                    cara={cara}
                    pilih={(c) => {
                      setGalat(null);
                      setCara(c);
                    }}
                    terkunci={sibuk}
                  />
                  {dinein ? (
                    <p className="redup">{t("Pelayan akan datang ke meja Anda.", "A waiter will come to your table.")}</p>
                  ) : (
                    <>
                      <p>{t("Tunjukkan kode ini di kasir.", "Show this code at the counter.")}</p>
                      <p className="kodeBesar">{data.kodeAmbil}</p>
                    </>
                  )}
                  {dipanggil && <p role="status"><strong>{t("Pelayan sudah dipanggil.", "A waiter has been called.")}</strong></p>}
                </>
              )}
              {!dinein && <p className="redup">{t("Pesanan dikirim ke dapur setelah lunas.", "The order goes to the kitchen once it is paid.")}</p>}
              <Peringatan kode={galat} />
            </section>
          </>
        )}
      </main>

      <div className="panelBayar">
        {rinci && (
          <ul className="rincian" id="rincianTotal">
            {belumLunas.flatMap((p) =>
              p.item.map((i, n) => (
                <li key={`${p.nomor}-${n}`}>
                  <span>{i.jumlah}x {namaMenu(i, bahasa)}</span>
                  <span>{rupiah(i.harga * i.jumlah)}</span>
                </li>
              )),
            )}
          </ul>
        )}
        <div>
          <button type="button" className="totalBuka" aria-expanded={rinci} aria-controls="rincianTotal" disabled={data.tagihan === 0} onClick={() => setRinci(!rinci)}>
            <small>
              {t("Total bayar", "Payment total")}
              {rinci ? <CaretDownIcon size={14} weight="bold" aria-hidden /> : <CaretUpIcon size={14} weight="bold" aria-hidden />}
            </small>
            <strong>{rupiah(data.tagihan)}</strong>
          </button>
          {data.tagihan > 0 &&
            (online ? (
              <button type="button" className="utama lebar" disabled={sibuk} onClick={bayarOnline}>
                {sibuk && aksi === "qris" ? t("Menyiapkan...", "Preparing...") : t("Bayar", "Pay")}
              </button>
            ) : (
              <button type="button" className="utama lebar" disabled={dipanggil || sibuk} onClick={panggil}>
                {sibuk ? t("Memanggil...", "Calling...") : t("Panggil pelayan", "Call waiter")}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
