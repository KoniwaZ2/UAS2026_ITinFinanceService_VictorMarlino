"use client";

import { useBahasa } from "@/src/lib/bahasa";
import { useMeluncur } from "@/src/lib/gerak";
import { KATEGORI, type Simpul, SUB } from "@/src/lib/konstanta";
import type { Kategori, MenuPelanggan } from "@/src/lib/tipe";

export type Saringan = { kategori: Kategori | "semua"; sub?: string; jenis?: string };

export const SEMUA: Saringan = { kategori: "semua" };

export const lolos = (m: MenuPelanggan, s: Saringan) =>
  (s.kategori === "semua" || m.kategori === s.kategori) && (!s.sub || m.sub === s.sub) && (!s.jenis || m.jenis === s.jenis);

type Opsi = { kode?: string; label: string };

function Baris({ label, opsi, aktif, pilih, kelas }: { label: string; opsi: Opsi[]; aktif?: string; pilih: (kode?: string) => void; kelas: string }) {
  const penanda = useMeluncur<HTMLDivElement>();
  return (
    <div ref={penanda} className={`${kelas} meluncur`} role="group" aria-label={label}>
      {opsi.map((o) => (
        <button key={o.kode ?? "semua"} type="button" aria-pressed={o.kode === aktif} onClick={() => pilih(o.kode)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

// Urutan pilihan dari kiri ke kanan, untuk menentukan arah geser daftar menu.
export function posisiSaring({ kategori, sub, jenis }: Saringan) {
  const subs = kategori === "semua" ? [] : (SUB[kategori] ?? []);
  const urutanSub = subs.findIndex((x) => x.kode === sub);
  const urutanJenis = subs[urutanSub]?.anak?.findIndex((x) => x.kode === jenis) ?? -1;
  return (Object.keys(KATEGORI).indexOf(kategori) + 1) * 10000 + (urutanSub + 1) * 100 + urutanJenis + 1;
}

export default function Saring({ nilai, pilih }: { nilai: Saringan; pilih: (nilai: Saringan) => void }) {
  const { bahasa, t } = useBahasa();
  const subs = nilai.kategori === "semua" ? undefined : SUB[nilai.kategori];
  const induk = subs?.find((x) => x.kode === nilai.sub);
  const opsi = (daftar: Simpul[], semua = t("Semua", "All")): Opsi[] => [
    { label: semua },
    ...daftar.map((x) => ({ kode: x.kode, label: x.nama[bahasa] })),
  ];

  return (
    <div className="saring">
      <Baris
        kelas="tab"
        label={t("Kategori", "Category")}
        opsi={opsi(Object.entries(KATEGORI).map(([kode, nama]) => ({ kode, nama })))}
        aktif={nilai.kategori === "semua" ? undefined : nilai.kategori}
        pilih={(kode) => pilih({ kategori: (kode as Kategori | undefined) ?? "semua" })}
      />
      {subs && (
        <Baris
          kelas="tab anak"
          label={t("Sub kategori", "Subcategory")}
          opsi={opsi(subs)}
          aktif={nilai.sub}
          pilih={(sub) => pilih({ kategori: nilai.kategori, sub })}
        />
      )}
      {induk?.anak && (
        <Baris
          kelas="tab anak jenis"
          label={induk.nama[bahasa]}
          opsi={opsi(induk.anak, t(`Semua ${induk.nama.id}`, `All ${induk.nama.en}`))}
          aktif={nilai.jenis}
          pilih={(jenis) => pilih({ ...nilai, jenis })}
        />
      )}
    </div>
  );
}
