"use client";

import { CheckCircleIcon, PlusCircleIcon, PlusIcon } from "@phosphor-icons/react";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { PESAN_GALAT } from "@/src/lib/pesanGalat";
import type { JenisSesi, MenuPelanggan } from "@/src/lib/tipe";
import { type DataBergabung, type Isi, namaMenu, porsiDari, totalDari } from "./bersama";
import Foto from "./Foto";
import KepalaLayar from "./KepalaLayar";
import Keranjang, { type AksiKeranjang } from "./Keranjang";
import PesananMeja from "./PesananMeja";
import { keLangkah, mundur } from "./useLangkah";

type Props = {
  data: DataBergabung;
  jenis: JenisSesi;
  judul: React.Ref<HTMLHeadingElement>;
  isi: Isi[];
  aksi: AksiKeranjang;
  tambahSaran: (m: MenuPelanggan) => void;
  takBisaPesan: boolean;
  bisaKirim: boolean;
  kirim: () => void;
};

export default function LayarPesanan({ data, jenis, judul, isi, aksi, tambahSaran, takBisaPesan, bisaKirim, kirim }: Props) {
  const { bahasa, t } = useBahasa();
  const dinein = jenis === "dine_in";
  const porsi = porsiDari(isi);
  const total = totalDari(isi);
  const saran = takBisaPesan
    ? []
    : data.menu.filter((m) => m.sub !== "ayam" && !m.habis && !isi.some((b) => b.kode === m.kode)).slice(0, 5);

  return (
    <div className="kolom layarLanjut">
      <KepalaLayar judul={t("Pesanan", "Order")} ref={judul} />
      <main id="isi" className="belah">
        <div className="utamaLanjut">
          <p className="jenisPesanan">
            <span>{t("Jenis pesanan", "Order type")}</span>
            <strong>
              {dinein
                ? t(`Makan di sini, Meja ${data.meja}`, `Dine in, Table ${data.meja}`)
                : t(`Bawa pulang, ${data.kodeAmbil}`, `Take away, ${data.kodeAmbil}`)}
              <CheckCircleIcon size={20} weight="bold" aria-hidden />
            </strong>
          </p>

          {saran.length > 0 && (
            <section>
              <h2 className="subjudul">{t("Cocok jadi teman makanmu", "Goes well with your meal")}</h2>
              <ul className="saran">
                {saran.map((m) => (
                  <li key={m.kode}>
                    <Foto foto={m.foto} ukuran="60px" />
                    <div>
                      <span>{namaMenu(m, bahasa)}</span>
                      <strong>{rupiah(m.harga)}</strong>
                    </div>
                    <button type="button" className="lingkar" aria-label={t(`Tambah ${m.nama_id}`, `Add ${m.nama_en}`)} onClick={() => tambahSaran(m)}>
                      <PlusCircleIcon size={28} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {takBisaPesan ? (
            <p className="alasan">{PESAN_GALAT.take_away_satu_pesanan[bahasa]}</p>
          ) : (
            <section>
              <div className="judulItem">
                <h2>{t("Item pesanan Anda", "Your items")} ({porsi})</h2>
                <button type="button" className="kecil" onClick={mundur}>
                  <PlusIcon size={16} weight="bold" aria-hidden />
                  {t("Tambah item", "Add item")}
                </button>
              </div>
              <Keranjang isi={isi} aksi={aksi} />
            </section>
          )}

          <section className="blok">
            <h2>{dinein ? t("Pesanan meja", "Table orders") : t("Pesanan terkirim", "Sent orders")}</h2>
            <PesananMeja pesanan={data.pesanan} jenis={jenis} />
            {data.tagihan > 0 && (
              <div className="tagihanMeja">
                <p>
                  <small>{dinein ? t("Total tagihan meja", "Table bill") : t("Total tagihan", "Bill")}</small>
                  <strong>{rupiah(data.tagihan)}</strong>
                </p>
                <button type="button" className="garis" onClick={() => keLangkah("bayar")}>{t("Lihat cara bayar", "How to pay")}</button>
              </div>
            )}
          </section>

          {dinein && (
            <section className="blok">
              <h2>{t(`Tamu di meja (${data.tamu.length}/${data.pax})`, `Guests at the table (${data.tamu.length}/${data.pax})`)}</h2>
              <ul className="daftarTamu">
                {data.tamu.map((nama) => (
                  <li key={nama} data-saya={nama === data.saya}>
                    {nama}
                    {nama === data.saya && ` (${t("Anda", "you")})`}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="sampingLanjut">
          {porsi > 0 && (
            <div className="rincianBayar">
              <h2>{t("Rincian pembayaran", "Payment details")}</h2>
              <dl className="angka">
                <dt>Subtotal <small>({porsi} {t("item", porsi === 1 ? "item" : "items")})</small></dt>
                <dd>{rupiah(total)}</dd>
                {data.tagihan > 0 && (
                  <>
                    <dt>{t("Pesanan sebelumnya, belum dibayar", "Earlier orders, unpaid")}</dt>
                    <dd>{rupiah(data.tagihan)}</dd>
                  </>
                )}
                <dt className="jumlahAkhir">Total</dt>
                <dd className="jumlahAkhir">{rupiah(total + data.tagihan)}</dd>
              </dl>
            </div>
          )}

          <div className="panelBayar">
            {dinein && <p className="info1">{t("Pesanan satu meja digabung dalam satu bill.", "Orders from this table share one bill.")}</p>}
            <div>
              {porsi > 0 && !takBisaPesan ? (
                <>
                  <p><small>{t("Total pesanan", "Order total")}</small><strong>{rupiah(total)}</strong></p>
                  <button type="button" className="utama" disabled={!bisaKirim} aria-haspopup="dialog" onClick={kirim}>
                    {dinein ? t("Kirim ke dapur", "Send to kitchen") : t("Kirim pesanan", "Send order")}
                  </button>
                </>
              ) : (
                <>
                  <p><small>{t("Total bayar", "Total payment")}</small><strong>{rupiah(data.tagihan)}</strong></p>
                  <button type="button" className="utama" disabled={data.tagihan === 0} onClick={() => keLangkah("bayar")}>
                    {t("Lanjut bayar", "Continue to payment")}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
