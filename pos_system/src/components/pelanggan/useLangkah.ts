"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Langkah = "menu" | "pesanan" | "bayar";

// Setiap langkah ditambahkan dari langkah sebelumnya, jadi urutannya sama dengan jarak ke menu.
const URUTAN: Langkah[] = ["menu", "pesanan", "bayar"];
const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((saat) => saat());

function langgan(saat: () => void) {
  pendengar.add(saat);
  window.addEventListener("popstate", saat);
  window.addEventListener("hashchange", saat);
  return () => {
    pendengar.delete(saat);
    window.removeEventListener("popstate", saat);
    window.removeEventListener("hashchange", saat);
  };
}

const baca = (): Langkah => URUTAN.find((l) => `#${l}` === window.location.hash) ?? "menu";

export function keLangkah(tujuan: Langkah) {
  const dari = URUTAN.indexOf(baca());
  for (const l of URUTAN.slice(dari + 1, URUTAN.indexOf(tujuan) + 1)) window.history.pushState({}, "", `#${l}`);
  kabari();
}

export const mundur = () => window.history.back();

export function keMenu() {
  const jarak = URUTAN.indexOf(baca());
  if (jarak > 0) window.history.go(-jarak);
}

export function useLangkah() {
  // Halaman yang dimuat langsung di tengah alur dimulai lagi dari menu.
  useEffect(() => {
    const jadwal = setTimeout(() => {
      if (!window.location.hash) return;
      window.history.replaceState({}, "", window.location.pathname + window.location.search);
      kabari();
    });
    return () => clearTimeout(jadwal);
  }, []);
  return useSyncExternalStore(langgan, baca, () => "menu" as const);
}
