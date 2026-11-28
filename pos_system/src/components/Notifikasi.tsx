"use client";

import { CheckCircleIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useBahasa } from "@/src/lib/bahasa";
import type { Teks } from "@/src/lib/tipe";

const LAMA_TAMPIL = 8000;

// Disimpan di modul supaya pesan tetap ada saat pindah halaman di sisi klien.
let aktif: { nomor: number; pesan: Teks } | null = null;
let nomor = 0;
const pendengar = new Set<() => void>();

function ubah(berikut: typeof aktif) {
  aktif = berikut;
  pendengar.forEach((saat) => saat());
}

function langgan(saat: () => void) {
  pendengar.add(saat);
  return () => {
    pendengar.delete(saat);
  };
}

export function beriTahu(pesan: Teks) {
  ubah({ nomor: ++nomor, pesan });
}

export default function Notifikasi() {
  const { bahasa, t } = useBahasa();
  const isi = useSyncExternalStore(langgan, () => aktif, () => null);
  const [disentuh, setDisentuh] = useState(false);
  const [difokus, setDifokus] = useState(false);
  const ditahan = disentuh || difokus;

  const tutup = () => {
    setDisentuh(false);
    setDifokus(false);
    ubah(null);
  };

  useEffect(() => {
    if (!isi || ditahan) return;
    const waktu = setTimeout(() => ubah(null), LAMA_TAMPIL);
    return () => clearTimeout(waktu);
  }, [isi, ditahan]);

  return (
    <>
      <p className="sr-only" role="status">
        {isi && <span key={isi.nomor}>{isi.pesan[bahasa]}</span>}
      </p>
      {isi && (
        <div
          key={isi.nomor}
          className="notifikasi"
          onPointerEnter={(e) => e.pointerType === "mouse" && setDisentuh(true)}
          onPointerLeave={() => setDisentuh(false)}
          onFocus={() => setDifokus(true)}
          onBlur={() => setDifokus(false)}
        >
          <CheckCircleIcon size={24} weight="fill" aria-hidden />
          <p>{isi.pesan[bahasa]}</p>
          <button type="button" aria-label={t("Tutup pemberitahuan", "Dismiss notification")} onClick={tutup}>
            <XIcon size={20} weight="bold" aria-hidden />
          </button>
        </div>
      )}
    </>
  );
}
