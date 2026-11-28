"use client";

import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import type { JenisSesi, PesananTamu } from "@/src/lib/tipe";
import { labelStatus, namaMenu } from "./bersama";

export default function PesananMeja({ pesanan, jenis }: { pesanan: PesananTamu[]; jenis: JenisSesi }) {
  const { bahasa, t } = useBahasa();

  if (pesanan.length === 0) return <p className="redup">{t("Belum ada pesanan terkirim.", "No orders sent yet.")}</p>;

  return (
    <ol className="pesananMeja">
      {pesanan.map((p) => {
        const [id, en, gaya] = labelStatus(p, jenis);
        return (
          <li key={p.nomor}>
            <div className="atas">
              <strong>
                #{p.nomor}, {p.atasNama}
                {p.milikSaya && ` (${t("Anda", "you")})`}
              </strong>
              <span className="status" data-status={gaya}>{t(id, en)}</span>
            </div>
            <ul>
              {p.item.map((i, n) => (
                <li key={n}>
                  <span>
                    {i.jumlah}x {namaMenu(i, bahasa)}
                    {i.catatan && <small>{i.catatan}</small>}
                  </span>
                  <span>{rupiah(i.harga * i.jumlah)}</span>
                </li>
              ))}
            </ul>
            {p.catatan && <p className="pesanDapur">{t("Catatan", "Note")}: {p.catatan}</p>}
            <div className="atas">
              <span className="status" data-lunas={p.lunas}>{p.lunas ? t("Lunas", "Paid") : t("Belum dibayar", "Unpaid")}</span>
              <strong>{rupiah(p.total)}</strong>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
