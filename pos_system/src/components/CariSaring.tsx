"use client";

import { FunnelSimpleIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useId, useRef, useState } from "react";
import { useBahasa } from "@/src/lib/bahasa";
import Lembar from "./Lembar";

type Opsi = readonly [kode: string, teks: string, jumlah?: number];
export type Grup = { label: string; opsi: readonly Opsi[]; aktif: string; pilih: (kode: string) => void };

// Opsi berkode "semua" berarti filter tidak aktif.
export const grup = <K extends string>(
  label: string,
  opsi: readonly (readonly [K, string, number?])[],
  aktif: K,
  pilih: (kode: K) => void,
): Grup => ({ label, opsi, aktif, pilih: (kode) => pilih(kode as K) });

type PropsCari = { petunjuk: string; cari: string; setCari: (nilai: string) => void };

export function KotakCari({ petunjuk, cari, setCari }: PropsCari) {
  return (
    <label className="kotakCari">
      <MagnifyingGlassIcon size={20} weight="bold" aria-hidden />
      <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder={petunjuk} aria-label={petunjuk} />
    </label>
  );
}

type Props = PropsCari & {
  daftar: Grup[];
  hasil: string;
  aksi?: React.ReactNode;
};

export default function CariSaring({ petunjuk, cari, setCari, daftar, hasil, aksi }: Props) {
  const { t } = useBahasa();
  const id = useId();
  const [buka, setBuka] = useState(false);
  const tombol = useRef<HTMLButtonElement>(null);
  const aktif = daftar.filter((g) => g.aktif !== "semua");
  const tutup = () => setBuka(false);

  return (
    <div className="cariSaring">
      <div className="barisCari">
        <KotakCari petunjuk={petunjuk} cari={cari} setCari={setCari} />
        <button ref={tombol} type="button" className="garis tombolSaring" aria-haspopup="dialog" onClick={() => setBuka(true)}>
          <FunnelSimpleIcon size={20} weight="bold" aria-hidden />
          Filter
          {aktif.length > 0 && <b>{aktif.length}<span className="sr-only"> {t("aktif", "active")}</span></b>}
        </button>
        {aksi}
      </div>
      {aktif.length > 0 && (
        <ul className="chip">
          {aktif.map((g) => {
            const teks = g.opsi.find(([kode]) => kode === g.aktif)?.[1];
            return (
              <li key={g.label}>
                <button
                  type="button"
                  aria-label={t(`Hapus filter ${teks}`, `Remove filter ${teks}`)}
                  onClick={() => {
                    g.pilih("semua");
                    tombol.current?.focus();
                  }}
                >
                  <span>{teks}<XIcon size={14} weight="bold" aria-hidden /></span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {buka && (
        <Lembar judul="Filter" tutup={tutup}>
          {daftar.map((g, i) => (
            <fieldset key={g.label} className="opsi">
              <legend>{g.label}</legend>
              {g.opsi.map(([kode, teks, jumlah]) => (
                <label key={kode}>
                  {teks}
                  {jumlah !== undefined && <small>({jumlah})</small>}
                  <input type="radio" name={`${id}-${i}`} checked={g.aktif === kode} onChange={() => g.pilih(kode)} />
                </label>
              ))}
            </fieldset>
          ))}
          <div className="aksiLembar">
            <button type="button" className="garis" disabled={aktif.length === 0} onClick={() => daftar.forEach((g) => g.pilih("semua"))}>
              {t("Hapus semua filter", "Clear all filters")}
            </button>
            <button type="button" className="utama" onClick={tutup}>{hasil}</button>
          </div>
        </Lembar>
      )}
    </div>
  );
}
