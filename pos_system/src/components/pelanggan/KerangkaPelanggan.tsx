"use client";

import { Kerangka, KerangkaMenu } from "@/src/components/Kerangka";

export default function KerangkaPelanggan() {
  return (
    <div className="aplikasi pelanggan">
      <div className="kolom layarMenu">
        <div className="spandukMenu" />
        <div className="info" aria-hidden>
          <div className="infoJudul">
            <Kerangka className="pendek" />
            <Kerangka className="pendek" />
          </div>
          <Kerangka className="tinggi" />
        </div>
        <KerangkaMenu jumlah={6} />
      </div>
    </div>
  );
}
