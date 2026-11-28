"use client";

import { CaretRightIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import CariSaring, { grup, type Grup } from "@/src/components/CariSaring";
import { useBahasa } from "@/src/lib/bahasa";
import { mengandung, rupiah } from "@/src/lib/format";
import { KATEGORI, SUB } from "@/src/lib/konstanta";
import type { Kategori, Menu } from "@/src/lib/tipe";
import { tidakCocok } from "../tidakCocok";
import { useLembar } from "../useLembar";
import FotoMenu from "./FotoMenu";
import LembarMenu from "./LembarMenu";

type Saring = { kategori: Kategori | "semua"; sub: string; jenis: string };
type Sedia = "semua" | "tersedia" | "habis";

const lolos = (m: Menu, s: Saring) =>
  (s.kategori === "semua" || m.kategori === s.kategori) &&
  (s.sub === "semua" || m.sub === s.sub) &&
  (s.jenis === "semua" || m.jenis === s.jenis);

export default function KelolaMenu({ menu }: { menu: Menu[] }) {
  const { bahasa, t } = useBahasa();
  const [cari, setCari] = useState("");
  const [saring, setSaring] = useState<Saring>({ kategori: "semua", sub: "semua", jenis: "semua" });
  const [sedia, setSedia] = useState<Sedia>("semua");
  const { buka, tombolTambah, mulai, selesai } = useLembar();

  const nama = (m: Menu) => (bahasa === "id" ? m.nama_id : m.nama_en);
  const daftar = menu.filter(
    (m) => lolos(m, saring) && (sedia === "semua" || (sedia === "habis") === m.habis) && mengandung([nama(m)], cari),
  );
  const dipilih = menu.find((m) => m.kode === buka);

  const semua = ["semua", t("Semua", "All")] as const;
  const jumlah = (s: Saring) => menu.filter((m) => lolos(m, s)).length;
  const subs = saring.kategori === "semua" ? undefined : SUB[saring.kategori];
  const induk = subs?.find((s) => s.kode === saring.sub);
  const kelompok: Grup[] = [
    grup(
      t("Kategori", "Category"),
      [semua, ...(Object.keys(KATEGORI) as Kategori[]).map((k) => [k, KATEGORI[k][bahasa], jumlah({ kategori: k, sub: "semua", jenis: "semua" })] as const)],
      saring.kategori,
      (kategori) => setSaring({ kategori: kategori as Saring["kategori"], sub: "semua", jenis: "semua" }),
    ),
  ];
  if (subs) {
    kelompok.push(grup(
      t("Sub kategori", "Subcategory"),
      [semua, ...subs.map((s) => [s.kode, s.nama[bahasa], jumlah({ ...saring, sub: s.kode, jenis: "semua" })] as const)],
      saring.sub,
      (sub) => setSaring((s) => ({ ...s, sub, jenis: "semua" })),
    ));
  }
  if (induk?.anak) {
    kelompok.push(grup(
      t("Jenis", "Type"),
      [semua, ...induk.anak.map((a) => [a.kode, a.nama[bahasa], jumlah({ ...saring, jenis: a.kode })] as const)],
      saring.jenis,
      (jenis) => setSaring((s) => ({ ...s, jenis })),
    ));
  }
  kelompok.push(grup<Sedia>(
    t("Ketersediaan", "Availability"),
    [
      semua,
      ["tersedia", t("Tersedia", "Available"), menu.filter((m) => !m.habis).length],
      ["habis", t("Habis", "Sold out"), menu.filter((m) => m.habis).length],
    ],
    sedia,
    setSedia,
  ));

  return (
    <>
      <h2 className="sr-only">Menu</h2>
      <CariSaring
        petunjuk={t("Cari menu", "Search menu")}
        cari={cari}
        setCari={setCari}
        daftar={kelompok}
        hasil={t(`Tampilkan ${daftar.length} menu`, `Show ${daftar.length} ${daftar.length === 1 ? "item" : "items"}`)}
        aksi={
          <button
            ref={tombolTambah}
            type="button"
            className="utama tombolTambah"
            aria-label={t("Tambah menu", "Add item")}
            aria-haspopup="dialog"
            onClick={(e) => mulai("baru", e.currentTarget)}
          >
            <PlusIcon size={18} weight="bold" aria-hidden />
            {t("Menu", "Item")}
          </button>
        }
      />

      {daftar.length === 0 && (
        <p className="kosong redup">
          {menu.length
            ? tidakCocok(t, cari, saring.kategori !== "semua" || sedia !== "semua", { id: "menu", en: "items" })
            : t("Belum ada menu. Tambahkan menu pertama.", "No items yet. Add the first one.")}
        </p>
      )}
      <ul className="daftar">
        {daftar.map((m) => (
          <li key={m.kode}>
            <button type="button" className="barisMenu" aria-haspopup="dialog" data-habis={m.habis} onClick={(e) => mulai(m.kode, e.currentTarget)}>
              <FotoMenu foto={m.foto} ukuran={56} />
              <span className="utamaBaris">
                <strong>{nama(m)}</strong>
                <span>{rupiah(m.harga)}</span>
              </span>
              {m.habis && <span className="status">{t("Habis", "Sold out")}</span>}
              <CaretRightIcon size={18} weight="bold" aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      {(buka === "baru" || dipilih) && <LembarMenu key={buka} menu={dipilih} selesai={selesai} />}
    </>
  );
}
