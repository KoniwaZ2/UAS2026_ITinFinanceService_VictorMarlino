"use client";

import { CaretDownIcon, CaretUpIcon, CashRegisterIcon, CreditCardIcon, MoneyIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { bayarDiKasir } from "@/src/app/meja/aksi";
import { Peringatan } from "@/src/components/Formulir";
import { beriTahu } from "@/src/components/Notifikasi";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { ALAMAT, NAMA_RESTO } from "@/src/lib/konstanta";
import type { CaraBayar, Jalur } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import { type DataBergabung, namaMenu } from "./bersama";
import KepalaLayar from "./KepalaLayar";

type Props = { data: DataBergabung; jalur: Jalur; judul: React.Ref<HTMLHeadingElement> };

export default function LayarBayar({ data, jalur, judul }: Props) {
  const { bahasa, t } = useBahasa();
  const [cara, setCara] = useState<CaraBayar>(data.caraBayar ?? "tunai");
  const [rinci, setRinci] = useState(false);
  const { sibuk, galat, setGalat, jalankan } = useAksi();
  const dinein = jalur.jenis === "dine_in";
  const dipanggil = data.panggilan === "bill" && data.caraBayar === cara;
  const belumLunas = data.pesanan.filter((p) => !p.lunas);

  const panggil = () =>
    jalankan(
      () => bayarDiKasir(jalur, cara),
      () => beriTahu({ id: "Pelayan sudah dipanggil untuk pembayaran.", en: "A waiter has been called for payment." }),
    );

  return (
    <div className="kolom layarLanjut layarBayar">
      <KepalaLayar judul={t("Pembayaran", "Payment")} ref={judul} />
      <main id="isi">
        <section className="blok">
          <h2>{t("Anda memesan dari", "You ordered from")}</h2>
          <p>{NAMA_RESTO}, {dinein ? t(`Meja ${data.meja}`, `Table ${data.meja}`) : data.kodeAmbil}</p>
          <p className="redup">{ALAMAT}</p>
        </section>

        {data.tagihan === 0 ? (
          <p className="blok" role="status">
            {data.pesanan.length ? t("Sudah lunas. Terima kasih.", "Paid. Thank you.") : t("Belum ada tagihan.", "Nothing to pay yet.")}
          </p>
        ) : (
          <section className="blok">
            <h2 className="denganIkon">
              <CashRegisterIcon size={24} aria-hidden />
              {t("Bayar di kasir", "Pay at the cashier")}
            </h2>
            {dinein ? (
              <fieldset className="opsi" disabled={sibuk} aria-label={t("Cara bayar", "Payment method")} onChange={() => setGalat(null)}>
                <label>
                  <MoneyIcon size={24} aria-hidden />
                  {t("Tunai", "Cash")}
                  <input type="radio" name="cara" checked={cara === "tunai"} onChange={() => setCara("tunai")} />
                </label>
                <label>
                  <CreditCardIcon size={24} aria-hidden />
                  {t("Kartu debit atau kredit", "Debit or credit card")}
                  <input type="radio" name="cara" checked={cara === "kartu"} onChange={() => setCara("kartu")} />
                </label>
              </fieldset>
            ) : (
              <>
                <p>{t("Bayar tunai atau kartu. Tunjukkan kode ini di kasir.", "Pay by cash or card. Show this code at the counter.")}</p>
                <p className="kodeBesar">{data.kodeAmbil}</p>
                <p className="redup">{t("Pesanan dikirim ke dapur setelah lunas.", "The order goes to the kitchen once it is paid.")}</p>
              </>
            )}
            {dinein && <p className="redup">{t("Pelayan akan datang ke meja Anda.", "A waiter will come to your table.")}</p>}
            {dinein && dipanggil && <p role="status"><strong>{t("Pelayan sudah dipanggil.", "A waiter has been called.")}</strong></p>}
            <Peringatan kode={galat} />
          </section>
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
          {dinein && (
            <button type="button" className="utama lebar" disabled={data.tagihan === 0 || dipanggil || sibuk} onClick={panggil}>
              {sibuk ? t("Memanggil...", "Calling...") : t("Panggil pelayan", "Call waiter")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
