"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { Baris } from "./bersama";

type Simpanan = { baris: Baris[]; catatan: string };

const KOSONG: Simpanan = { baris: [], catatan: "" };
const pendengar = new Set<() => void>();
// Cadangan bila sessionStorage diblokir peramban.
const memori = new Map<string, string>();
const terurai = new Map<string, { mentah: string; isi: Simpanan }>();

function langgan(saat: () => void) {
  pendengar.add(saat);
  return () => {
    pendengar.delete(saat);
  };
}

function baca(kunci: string): Simpanan {
  let mentah: string | null = null;
  try {
    mentah = sessionStorage.getItem(kunci);
  } catch {}
  mentah ??= memori.get(kunci) ?? null;
  if (!mentah) return KOSONG;

  const lama = terurai.get(kunci);
  if (lama?.mentah === mentah) return lama.isi;

  let isi = KOSONG;
  try {
    const data = JSON.parse(mentah) as Partial<Simpanan> | null;
    if (Array.isArray(data?.baris)) isi = { baris: data.baris, catatan: String(data.catatan ?? "") };
  } catch {}
  terurai.set(kunci, { mentah, isi });
  return isi;
}

function tulis(kunci: string, isi: Simpanan | null) {
  const mentah = isi && (isi.baris.length || isi.catatan) ? JSON.stringify(isi) : null;
  memori.delete(kunci);
  try {
    if (mentah) sessionStorage.setItem(kunci, mentah);
    else sessionStorage.removeItem(kunci);
  } catch {
    if (mentah) memori.set(kunci, mentah);
  }
  pendengar.forEach((saat) => saat());
}

// Keranjang bertahan saat halaman dimuat ulang. Dikosongkan bila HP ini belum bergabung di sesi yang berjalan.
export function useKeranjang(kunci: string, bergabung: boolean) {
  const isi = useSyncExternalStore(langgan, () => baca(kunci), () => KOSONG);

  useEffect(() => {
    if (!bergabung) tulis(kunci, null);
  }, [kunci, bergabung]);

  const setKeranjang = useCallback(
    (ubah: Baris[] | ((lama: Baris[]) => Baris[])) => {
      const lama = baca(kunci);
      tulis(kunci, { ...lama, baris: typeof ubah === "function" ? ubah(lama.baris) : ubah });
    },
    [kunci],
  );
  const setCatatan = useCallback((catatan: string) => tulis(kunci, { ...baca(kunci), catatan }), [kunci]);

  return { keranjang: isi.baris, catatan: isi.catatan, setKeranjang, setCatatan };
}
