"use client";

import { useState } from "react";
import CariSaring, { grup } from "@/src/components/CariSaring";
import { useBahasa } from "@/src/lib/bahasa";
import { mengandung, rupiah } from "@/src/lib/format";
import { KATEGORI } from "@/src/lib/konstanta";
import type { Kategori, MenuTerjual } from "@/src/lib/tipe";
import { tidakCocok } from "../tidakCocok";

export default function MenuTerlaris({ menu }: { menu: MenuTerjual[] }) {
  const { bahasa, t } = useBahasa();
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState<Kategori | "semua">("semua");

  const nama = (m: MenuTerjual) => (bahasa === "id" ? m.nama_id : m.nama_en);
  // Peringkat dihitung dari seluruh menu agar tetap sama saat disaring.
  const daftar = menu
    .map((m, i) => ({ ...m, peringkat: i + 1 }))
    .filter((m) => (kategori === "semua" || m.kategori === kategori) && mengandung([nama(m)], cari));

  return (
    <section>
      <h3>{t("Menu terlaris", "Best sellers")}</h3>
      <CariSaring
        petunjuk={t("Cari menu", "Search menu")}
        cari={cari}
        setCari={setCari}
        daftar={[
          grup<Kategori | "semua">(
            t("Kategori", "Category"),
            [
              ["semua", t("Semua", "All")],
              ...(Object.keys(KATEGORI) as Kategori[]).map(
                (k) => [k, KATEGORI[k][bahasa], menu.filter((m) => m.kategori === k).length] as const,
              ),
            ],
            kategori,
            setKategori,
          ),
        ]}
        hasil={t(`Tampilkan ${daftar.length} menu`, `Show ${daftar.length} ${daftar.length === 1 ? "item" : "items"}`)}
      />
      {daftar.length === 0 && (
        <p className="kosong redup">{tidakCocok(t, cari, kategori !== "semua", { id: "menu", en: "items" })}</p>
      )}
      <ol className="laris">
        {daftar.map((m) => (
          <li key={m.kode}>
            <span className="peringkat">{m.peringkat}</span>
            <span className="utamaBaris">
              <strong>{nama(m)}</strong>
              <small>{KATEGORI[m.kategori][bahasa]}</small>
            </span>
            <span className="nilai">
              <strong>{t(`${m.porsi} porsi`, `${m.porsi} ${m.porsi === 1 ? "portion" : "portions"}`)}</strong>
              <small>{rupiah(m.pendapatan)}</small>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
