"use client";

import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { ALAMAT, NAMA_RESTO } from "@/src/lib/konstanta";
import type { JenisSesi } from "@/src/lib/tipe";
import type { DataPesan } from "./bersama";
import { LogoResto } from "./Merek";

export default function KartuInfo({ data, jenis, bukaPesanan }: { data: DataPesan; jenis: JenisSesi; bukaPesanan: () => void }) {
  const { t } = useBahasa();
  const gabung = data.keadaan === "bergabung" ? data : null;
  const tamu = gabung?.tamu ?? [];
  const terisi = data.keadaan === "bergabung" ? data.tamu.length : data.terisi;
  const dinein = jenis === "dine_in";

  return (
    <div className="info">
      <div className="infoJudul">
        <LogoResto />
        <div>
          <h1>{NAMA_RESTO}</h1>
          <small>{ALAMAT}</small>
        </div>
      </div>
      <div className="statistik">
        <p>
          <small>{t("Tamu", "Guests")}</small>
          <strong>{dinein ? `${terisi}/${data.pax}` : terisi}</strong>
        </p>
        <button type="button" disabled={!gabung} onClick={bukaPesanan}>
          <small>{t("Pesanan", "Orders")}</small>
          <strong>{gabung?.pesanan.length ?? 0}</strong>
        </button>
        <p>
          <small>{t("Tagihan", "Bill")}</small>
          <strong>{rupiah(gabung?.tagihan ?? 0)}</strong>
        </p>
      </div>
      {dinein && (
        <div className="barisKursi">
          <ul className="kursi" aria-label={t(`${terisi} dari ${data.pax} kursi terisi`, `${terisi} of ${data.pax} seats taken`)}>
            {Array.from({ length: data.pax }, (_, i) => {
              const nama = tamu[i];
              return (
                <li key={i} data-isi={i < terisi} data-saya={nama !== undefined && nama === gabung?.saya} title={nama}>
                  <span>{nama ?? (i < terisi ? t("Terisi", "Taken") : t("Kosong", "Empty"))}</span>
                </li>
              );
            })}
          </ul>
          {gabung && terisi >= data.pax && (
            <p>{t("Ada orang tambahan? Panggil pelayan untuk menambah jumlah orang.", "Someone else joining? Call a waiter to raise the party size.")}</p>
          )}
        </div>
      )}
    </div>
  );
}
