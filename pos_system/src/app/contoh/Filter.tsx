import { type Bahasa, type Kategori, type Menu, type Simpul, type T, KATEGORI, SUB } from "./data";

export type Saring = { kategori: Kategori | "semua"; sub?: string; jenis?: string };

export const SEMUA: Saring = { kategori: "semua" };

export const lolos = (m: Menu, s: Saring) =>
  (s.kategori === "semua" || m.kategori === s.kategori) &&
  (!s.sub || m.sub === s.sub) &&
  (!s.jenis || m.jenis === s.jenis);

type Props = { t: T; bahasa: Bahasa; nilai: Saring; pilih: (nilai: Saring) => void };

type Opsi = { kode?: string; label: string };

export default function Filter({ t, bahasa, nilai, pilih }: Props) {
  const subs = nilai.kategori === "semua" ? undefined : SUB[nilai.kategori];
  const induk = subs?.find((x) => x.kode === nilai.sub);
  const jenis = induk?.anak;
  const opsi = (daftar: Simpul[], semua = t("Semua", "All")): Opsi[] => [{ label: semua }, ...daftar.map((x) => ({ kode: x.kode, label: x.nama[bahasa] }))];

  const baris = (label: string, daftar: Opsi[], aktif: string | undefined, saat: (kode?: string) => void, kelas = "tab") => (
    <div className={kelas} role="group" aria-label={label}>
      {daftar.map((o) => (
        <button key={o.kode ?? "semua"} type="button" aria-pressed={o.kode === aktif} onClick={() => saat(o.kode)}>
          {o.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="saring">
      {baris(
        t("Kategori", "Category"),
        opsi(Object.entries(KATEGORI).map(([kode, nama]) => ({ kode, nama }))),
        nilai.kategori === "semua" ? undefined : nilai.kategori,
        (kode) => pilih({ kategori: (kode as Kategori | undefined) ?? "semua" }),
      )}
      {subs && baris(t("Sub kategori", "Subcategory"), opsi(subs), nilai.sub, (sub) => pilih({ kategori: nilai.kategori, sub }), "tab anak")}
      {induk && jenis && baris(
        induk.nama[bahasa],
        opsi(jenis, t(`Semua ${induk.nama.id}`, `All ${induk.nama.en}`)),
        nilai.jenis,
        (j) => pilih({ ...nilai, jenis: j }),
        "tab anak jenis",
      )}
    </div>
  );
}
