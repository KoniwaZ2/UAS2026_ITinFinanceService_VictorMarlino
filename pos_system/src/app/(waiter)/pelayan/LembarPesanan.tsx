"use client";

import { asal, labelPesanan, namaItem } from "@/src/components/bersamaStaf";
import Lembar from "@/src/components/Lembar";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import type { PesananStaf } from "@/src/lib/tipe";

export default function LembarPesanan({ pesanan: p, tutup }: { pesanan: PesananStaf; tutup: () => void }) {
  const { bahasa, t } = useBahasa();
  const label = labelPesanan(p);

  return (
    <Lembar judul={t(`Pesanan #${p.nomor}`, `Order #${p.nomor}`)} tutup={tutup}>
      <dl className="angka">
        <dt>{t("Asal", "From")}</dt>
        <dd>{asal(t, p)}</dd>
        <dt>{t("Nama", "Name")}</dt>
        <dd>{p.atasNama}</dd>
        <dt>Status</dt>
        <dd><span className="status" data-status={label.gaya}>{t(label.id, label.en)}</span></dd>
      </dl>
      <ul className="rincian">
        {p.item.map((i, n) => (
          <li key={n}>
            <div>
              <span>{i.jumlah}x {namaItem(i, bahasa)}</span>
              <small>{t(`${rupiah(i.harga)} per item, dipesan ${p.atasNama}`, `${rupiah(i.harga)} each, ordered by ${p.atasNama}`)}</small>
              {i.catatan && <small><em>{t("Catatan", "Note")}: {i.catatan}</em></small>}
            </div>
            <span>{rupiah(i.harga * i.jumlah)}</span>
          </li>
        ))}
      </ul>
      {p.catatan && <p className="pesanDapur">{t("Catatan pesanan", "Order note")}: {p.catatan}</p>}
      <dl className="angka">
        <dt>Total</dt>
        <dd className="jumlahAkhir">{rupiah(p.total)}</dd>
        <dt>{t("Pembayaran", "Payment")}</dt>
        <dd>{p.lunas ? t("Lunas", "Paid") : t("Belum dibayar", "Unpaid")}</dd>
      </dl>
    </Lembar>
  );
}
