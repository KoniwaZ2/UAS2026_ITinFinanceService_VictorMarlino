"use client";

import { useState } from "react";
import Lembar from "@/src/components/Lembar";
import PilihBahasa from "@/src/components/PilihBahasa";
import { useBahasa } from "@/src/lib/bahasa";
import { ALAMAT, NAMA_RESTO } from "@/src/lib/konstanta";
import type { Jalur } from "@/src/lib/tipe";
import BarisAkun from "./BarisAkun";
import type { DataPesan } from "./bersama";
import FormGabung from "./FormGabung";
import { GambarHeader, LogoResto } from "./Merek";

export default function AwalBawaPulang({ data, jalur, namaAkun }: { data: DataPesan; jalur: Jalur; namaAkun: string | null }) {
  const { t } = useBahasa();
  const [buka, setBuka] = useState(false);

  return (
    <main id="isi" className="kolom awal">
      <div className="spanduk">
        <PilihBahasa ringkas />
        <GambarHeader />
        <h1>{NAMA_RESTO}</h1>
        <p className="alamatPanel">{ALAMAT}</p>
      </div>
      <div className="isiAwal">
        <div className="kartuResto">
          <LogoResto />
          <div>
            <strong>{NAMA_RESTO}</strong>
            <small>{ALAMAT}</small>
          </div>
        </div>
        <p className="nomorMeja">{t(`Kode bawa pulang: ${data.kodeAmbil}`, `Take away code: ${data.kodeAmbil}`)}</p>

        <h2>{t("Cara pesan", "How to order")}</h2>
        <ol className="langkah">
          <li><span>1</span>{t("Pesan", "Order")}</li>
          <li><span>2</span>{t("Bayar", "Pay")}</li>
          <li><span>3</span>{t("Ambil", "Pick up")}</li>
        </ol>

        {data.keadaan === "penuh" ? (
          <p className="alasan" role="alert">
            {t("QR ini sudah dipakai di HP lain. Minta QR baru kepada pelayan.", "This QR code is already used on another phone. Ask a waiter for a new one.")}
          </p>
        ) : (
          <button type="button" className="utama mulai" aria-haspopup="dialog" onClick={() => setBuka(true)}>
            {t("Mulai pesan", "Start ordering")}
          </button>
        )}

        <BarisAkun jalur={jalur} nama={namaAkun} />
      </div>

      {buka && data.keadaan === "belum_gabung" && (
        <Lembar judul={t("Bawa pulang", "Take away")} tutup={() => setBuka(false)} tutupLabel={t("Batal", "Cancel")}>
          <FormGabung jalur={jalur} pax={data.pax} namaAkun={namaAkun} />
        </Lembar>
      )}
    </main>
  );
}
