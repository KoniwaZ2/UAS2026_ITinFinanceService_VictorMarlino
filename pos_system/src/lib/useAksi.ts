"use client";

import { useRef, useState, useTransition } from "react";
import { aman } from "@/src/components/Formulir";
import type { Hasil, KodeGalat } from "./tipe";

// Server tidak menolak kiriman ganda, jadi satu aksi saja yang boleh berjalan.
export function useAksi() {
  const [sibuk, mulai] = useTransition();
  const [galat, setGalat] = useState<KodeGalat | null>(null);
  const terkunci = useRef(false);

  function jalankan(aksi: () => Promise<Hasil>, berhasil?: (hasil: Extract<Hasil, { ok: true }>) => void) {
    if (terkunci.current) return;
    terkunci.current = true;
    setGalat(null);
    mulai(async () => {
      try {
        const hasil = await aman(aksi);
        if (hasil.ok) berhasil?.(hasil);
        else setGalat(hasil.galat);
      } finally {
        terkunci.current = false;
      }
    });
  }

  return { sibuk, galat, setGalat, jalankan };
}
