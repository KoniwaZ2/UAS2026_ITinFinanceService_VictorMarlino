"use client";

import { useLayoutEffect, useRef } from "react";

// Tanpa fill, jadi tidak ada transform tertinggal yang menggeser elemen fixed.
const GERAK = { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

const tenang = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Untuk wadah berkelas "meluncur": penanda pilihan bergerak dari tombol lama ke tombol baru.
export function useMeluncur<T extends HTMLElement>() {
  const wadah = useRef<T>(null);
  const lama = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const baru = wadah.current?.querySelector<HTMLElement>(':scope > :is([aria-pressed="true"], [aria-current])') ?? null;
    const dari = lama.current;
    lama.current = baru;
    if (!baru || !dari || dari === baru || !dari.offsetWidth || !baru.offsetWidth || tenang()) return;
    const geser = `translate(${dari.offsetLeft - baru.offsetLeft}px, ${dari.offsetTop - baru.offsetTop}px)`;
    const skala = `scale(${dari.offsetWidth / baru.offsetWidth}, ${dari.offsetHeight / baru.offsetHeight})`;
    baru.animate([{ transform: `${geser} ${skala}` }, { transform: "none" }], { ...GERAK, pseudoElement: "::before" });
  });

  return wadah;
}

// Isi masuk dari kanan bila posisi naik dan dari kiri bila turun. Posisi negatif tidak dianimasikan.
export function useGeser(posisi: number, sasaran: string) {
  const lama = useRef(posisi);

  useLayoutEffect(() => {
    const dari = lama.current;
    lama.current = posisi;
    if (dari === posisi || dari < 0 || posisi < 0 || tenang()) return;
    const x = posisi > dari ? 48 : -48;
    document.querySelectorAll(sasaran).forEach((elemen) =>
      elemen.animate(
        [
          { transform: `translateX(${x}px)`, opacity: 0.4 },
          { transform: "none", opacity: 1 },
        ],
        GERAK,
      ),
    );
  }, [posisi, sasaran]);
}
