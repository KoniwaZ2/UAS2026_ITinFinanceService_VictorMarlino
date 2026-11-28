"use client";

import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import { KUNCI_BAHASA } from "./konstanta";
import type { Bahasa, T } from "./tipe";

const pendengar = new Set<() => void>();
// Cadangan bila localStorage diblokir peramban.
let diMemori: Bahasa = "id";

function baca(): Bahasa {
  try {
    return localStorage.getItem(KUNCI_BAHASA) === "en" ? "en" : "id";
  } catch {
    return diMemori;
  }
}

function langgan(saat: () => void) {
  pendengar.add(saat);
  window.addEventListener("storage", saat);
  return () => {
    pendengar.delete(saat);
    window.removeEventListener("storage", saat);
  };
}

export function gantiBahasa(bahasa: Bahasa) {
  diMemori = bahasa;
  try {
    localStorage.setItem(KUNCI_BAHASA, bahasa);
  } catch {}
  pendengar.forEach((saat) => saat());
}

export function useBahasa() {
  const bahasa = useSyncExternalStore(langgan, baca, () => "id" as const);
  const t: T = useCallback((id, en) => (bahasa === "id" ? id : en), [bahasa]);
  return { bahasa, t, gantiBahasa };
}

export function SinkronBahasa() {
  const { bahasa } = useBahasa();
  useLayoutEffect(() => {
    // Saat hidrasi nilainya masih "id"; tunggu sampai sama dengan pilihan tersimpan.
    if (bahasa !== baca()) return;
    document.documentElement.lang = bahasa;
    // Dua frame: beri waktu komponen yang dihidrasi belakangan untuk berganti bahasa.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => document.documentElement.removeAttribute("data-tunggu"));
    });
    return () => cancelAnimationFrame(frame);
  }, [bahasa]);
  return null;
}
