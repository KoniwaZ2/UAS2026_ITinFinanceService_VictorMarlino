"use client";

import { useSyncExternalStore } from "react";
import type { Bahasa, PesananStaf, T } from "@/src/lib/tipe";

export const asal = (t: T, p: Pick<PesananStaf, "meja" | "kodeAmbil">) =>
  p.meja === null ? `Take away ${p.kodeAmbil}` : t(`Meja ${p.meja}`, `Table ${p.meja}`);

export const namaItem = (i: { nama_id: string; nama_en: string }, bahasa: Bahasa) => (bahasa === "id" ? i.nama_id : i.nama_en);

export const isiPesanan = (p: PesananStaf, bahasa: Bahasa) => p.item.map((i) => `${i.jumlah}x ${namaItem(i, bahasa)}`).join(", ");

export const cariPesanan = (t: T, p: PesananStaf) => [
  asal(t, p),
  p.atasNama,
  `#${p.nomor}`,
  ...p.item.flatMap((i) => [i.nama_id, i.nama_en]),
];

// Take away baru masuk dapur setelah lunas.
export const belumDibayar = (p: PesananStaf) => p.meja === null && p.status === "baru" && !p.lunas;

export function labelPesanan(p: PesananStaf): { id: string; en: string; gaya?: "baru" | "siap" } {
  if (belumDibayar(p)) return { id: "Menunggu pembayaran", en: "Awaiting payment" };
  if (p.status === "baru") return { id: "Baru", en: "New", gaya: "baru" };
  if (p.status === "dimasak") return { id: "Dimasak", en: "Cooking" };
  if (p.status === "siap") return { id: "Siap diantar", en: "Ready to serve", gaya: "siap" };
  return { id: "Sudah diantar", en: "Served" };
}

const JEDA_JAM = 15000;

function langganJam(saat: () => void) {
  const jam = setInterval(saat, JEDA_JAM);
  return () => clearInterval(jam);
}

// null saat render server agar hidrasi tidak bergantung pada jam.
export const useSekarang = () =>
  useSyncExternalStore(
    langganJam,
    () => Math.floor(Date.now() / JEDA_JAM) * JEDA_JAM,
    () => null,
  );

export function lamaMenunggu(t: T, sejak: string, sekarang: number) {
  const menit = Math.max(0, Math.floor((sekarang - Date.parse(sejak)) / 60000));
  if (menit < 1) return t("Baru saja masuk", "Just in");
  const jam = Math.floor(menit / 60);
  const sisa = menit % 60;
  if (!jam) return t(`Menunggu ${menit} menit`, `Waiting ${menit} min`);
  return t(`Menunggu ${jam} jam ${sisa} menit`, `Waiting ${jam} h ${sisa} min`);
}
