import type { T, Teks } from "@/src/lib/tipe";

export function tidakCocok(t: T, cari: string, disaring: boolean, apa: Teks) {
  const kata = cari.trim();
  if (!kata) {
    return t(`Tidak ada ${apa.id} pada filter ini. Hapus filter untuk melihat semua.`, `No ${apa.en} match this filter. Clear it to see everything.`);
  }
  return disaring
    ? t(`Tidak ada ${apa.id} yang cocok dengan "${kata}". Ubah pencarian atau hapus filter.`, `No ${apa.en} match "${kata}". Change the search or clear the filters.`)
    : t(`Tidak ada ${apa.id} yang cocok dengan "${kata}". Coba kata lain.`, `No ${apa.en} match "${kata}". Try another word.`);
}
