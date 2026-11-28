"use client";

import { useState } from "react";
import { tandaiHabis } from "@/src/app/(admin)/aksiMenu";
import { useBahasa } from "@/src/lib/bahasa";
import { mengandung } from "@/src/lib/format";
import { KATEGORI, SUB } from "@/src/lib/konstanta";
import type { Kategori, MenuPelanggan } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import { namaItem } from "./bersamaStaf";
import CariSaring, { grup, type Grup } from "./CariSaring";
import { Peringatan } from "./Formulir";
import { beriTahu } from "./Notifikasi";

type Saring = { kategori: Kategori | "semua"; sub: string; jenis: string };

const SEMUA: Saring = { kategori: "semua", sub: "semua", jenis: "semua" };

const lolos = (m: MenuPelanggan, s: Saring) =>
  (s.kategori === "semua" || m.kategori === s.kategori) &&
  (s.sub === "semua" || m.sub === s.sub) &&
  (s.jenis === "semua" || m.jenis === s.jenis);

function Sakelar({ menu: m }: { menu: MenuPelanggan }) {
  const { bahasa, t } = useBahasa();
  const { sibuk, galat, jalankan } = useAksi();

  function ganti(habis: boolean) {
    jalankan(
      () => tandaiHabis(m.kode, habis),
      () =>
        beriTahu(
          habis
            ? { id: `${m.nama_id} ditandai habis.`, en: `${m.nama_en} marked sold out.` }
            : { id: `${m.nama_id} tersedia lagi.`, en: `${m.nama_en} is available again.` },
        ),
    );
  }

  return (
    <li>
      <label aria-busy={sibuk}>
        <input type="checkbox" checked={!m.habis} disabled={sibuk} onChange={(e) => ganti(!e.target.checked)} />
        <span>{namaItem(m, bahasa)}</span>
        {sibuk ? (
          <small>{t("Menyimpan...", "Saving...")}</small>
        ) : (
          m.habis && <small className="status">{t("Habis", "Sold out")}</small>
        )}
      </label>
      <Peringatan kode={galat} />
    </li>
  );
}

export default function KetersediaanMenu({ menu }: { menu: MenuPelanggan[] }) {
  const { bahasa, t } = useBahasa();
  const [cari, setCari] = useState("");
  const [saring, setSaring] = useState<Saring>(SEMUA);
  const daftar = menu.filter((m) => lolos(m, saring) && mengandung([namaItem(m, bahasa)], cari));
  const habis = menu.filter((m) => m.habis).length;

  const semua = ["semua", t("Semua", "All")] as const;
  const jumlah = (s: Saring) => menu.filter((m) => lolos(m, s)).length;
  const subs = saring.kategori === "semua" ? undefined : SUB[saring.kategori];
  const induk = subs?.find((s) => s.kode === saring.sub);
  const kelompok: Grup[] = [
    grup(
      t("Kategori", "Category"),
      [semua, ...(Object.keys(KATEGORI) as Kategori[]).map((k) => [k, KATEGORI[k][bahasa], jumlah({ ...SEMUA, kategori: k })] as const)],
      saring.kategori,
      (kategori) => setSaring({ ...SEMUA, kategori: kategori as Saring["kategori"] }),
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

  const kata = cari.trim();

  return (
    <>
      <CariSaring
        petunjuk={t("Cari nama menu", "Search item name")}
        cari={cari}
        setCari={setCari}
        daftar={kelompok}
        hasil={t(`Tampilkan ${daftar.length} menu`, `Show ${daftar.length} ${daftar.length === 1 ? "item" : "items"}`)}
      />
      <p className="redup ringkasMenu">
        {t("Centang berarti tersedia.", "Ticked means available.")}{" "}
        {habis
          ? t(`${habis} menu habis.`, `${habis} sold out.`)
          : t("Semua menu tersedia.", "Everything is available.")}
      </p>
      {daftar.length === 0 && (
        <p className="redup">
          {!menu.length
            ? t("Belum ada menu. Minta admin menambahkannya.", "No menu items yet. Ask an admin to add some.")
            : kata
              ? t(`Tidak ada menu yang cocok dengan "${kata}". Ubah pencarian atau hapus filter.`, `No items match "${kata}". Change the search or remove the filter.`)
              : t("Belum ada menu di kategori ini.", "Nothing in this category yet.")}
        </p>
      )}
      <ul className="sakelar">
        {daftar.map((m) => (
          <Sakelar key={m.kode} menu={m} />
        ))}
      </ul>
    </>
  );
}
