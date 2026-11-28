"use client";

import { GlobeIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { type Bahasa, type T, AKUN_AWAL, MEJA_AWAL, MENU_AWAL, PESANAN_AWAL } from "./data";
import Pelanggan from "./Pelanggan";
import { Admin, Dapur, Pelayan } from "./Staf";
import { useToko } from "./toko";

const PERAN = [
  ["pelanggan", "Pelanggan", "Customer"],
  ["dapur", "Dapur", "Kitchen"],
  ["pelayan", "Pelayan", "Waiter"],
  ["admin", "Admin", "Admin"],
] as const;

export default function Contoh() {
  const [bahasa, setBahasa] = useState<Bahasa>("id");
  const [peran, setPeran] = useState<(typeof PERAN)[number][0]>("pelanggan");
  const toko = useToko(MENU_AWAL, MEJA_AWAL, PESANAN_AWAL, AKUN_AWAL);
  const t: T = (id, en) => (bahasa === "id" ? id : en);

  return (
    <div className="aks" lang={bahasa}>
      <a className="lompat" href="#isi">{t("Lompat ke isi", "Skip to content")}</a>
      <header className="kepala">
        <p className="merek">Ayam Kremes Sedap</p>
        <nav className="peran" aria-label={t("Pilih tampilan", "Choose a view")}>
          {PERAN.map(([kunci, id, en]) => (
            <button key={kunci} aria-current={peran === kunci ? "page" : undefined} onClick={() => setPeran(kunci)}>
              {t(id, en)}
            </button>
          ))}
        </nav>
        <button className="bahasa" onClick={() => setBahasa(bahasa === "id" ? "en" : "id")}>
          <GlobeIcon size={18} weight="bold" aria-hidden />
          {bahasa === "id" ? "English" : "Bahasa Indonesia"}
        </button>
      </header>
      <p className="catatan">
        {t("Contoh tampilan dengan data contoh. Tidak ada pesanan atau pembayaran sungguhan.", "Sample screens with sample data. No real orders or payments.")}
      </p>
      <main className="isi" id="isi">
        <div hidden={peran !== "pelanggan"}>
          <Pelanggan t={t} bahasa={bahasa} toko={toko} tampil={peran === "pelanggan"} gantiBahasa={() => setBahasa(bahasa === "id" ? "en" : "id")} />
        </div>
        {peran === "dapur" && <Dapur t={t} bahasa={bahasa} toko={toko} />}
        {peran === "pelayan" && <Pelayan t={t} bahasa={bahasa} toko={toko} />}
        {peran === "admin" && <Admin t={t} bahasa={bahasa} toko={toko} />}
      </main>
    </div>
  );
}
