"use client";

import { NotePencilIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import Jumlah from "@/src/components/Jumlah";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { BATAS } from "@/src/lib/konstanta";
import { type Isi, namaMenu, penuhItem } from "./bersama";

export type AksiKeranjang = {
  ubah: (baris: Isi, selisih: number) => void;
  sunting: (kode: string) => void;
  buangHabis: () => void;
  catatan: string;
  setCatatan: (nilai: string) => void;
};

export default function Keranjang({ isi, aksi }: { isi: Isi[]; aksi: AksiKeranjang }) {
  const { bahasa, t } = useBahasa();

  if (isi.length === 0) {
    return <p className="redup isiBlok">{t("Belum ada isi. Tambahkan dari menu.", "Empty. Add something from the menu.")}</p>;
  }

  return (
    <>
      <ul className="item">
        {isi.map((b) => {
          const nama = namaMenu(b, bahasa);
          return (
            <li key={b.kode}>
              <div className="atas">
                <strong>{nama}</strong>
                <button type="button" className="kecil" aria-label={t(`Catatan untuk ${nama}`, `Note for ${nama}`)} aria-haspopup="dialog" onClick={() => aksi.sunting(b.kode)}>
                  <PencilSimpleIcon size={16} aria-hidden />
                  {t("Catatan", "Note")}
                </button>
              </div>
              {b.habis && <span className="status" data-status="habis">{t("Habis", "Sold out")}</span>}
              {b.catatan && (
                <p className="catatanItem">
                  <NotePencilIcon size={16} aria-hidden />
                  {b.catatan}
                </p>
              )}
              <div className="bawah">
                <strong>{rupiah(b.harga * b.jumlah)}</strong>
                <Jumlah nilai={b.jumlah} untuk={nama} penuh={b.habis || penuhItem(b.jumlah)} kurang={() => aksi.ubah(b, -1)} tambah={() => aksi.ubah(b, 1)} />
              </div>
            </li>
          );
        })}
      </ul>
      {isi.some((b) => b.habis) && (
        <div role="alert" className="adaHabis">
          <p>{t("Ada menu yang baru saja habis.", "Something just sold out.")}</p>
          <button type="button" className="garis ikon" onClick={aksi.buangHabis}>
            <TrashIcon size={18} weight="bold" aria-hidden />
            {t("Keluarkan", "Remove it")}
          </button>
        </div>
      )}
      <label className="catatanLain">
        <NotePencilIcon size={20} aria-hidden />
        <input
          value={aksi.catatan}
          maxLength={BATAS.catatanPesanan}
          aria-label={t("Catatan untuk pesanan", "Note for this order")}
          placeholder={t("Tambah catatan pesanan", "Add an order note")}
          onChange={(e) => aksi.setCatatan(e.target.value)}
        />
      </label>
    </>
  );
}
