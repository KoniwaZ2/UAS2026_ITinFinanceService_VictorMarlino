"use client";

import type { Hasil, KodeGalat } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import { aman } from "./Formulir";

type Props = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "type" | "disabled"> & {
  aksi: () => Promise<Hasil>;
  // Galat dilaporkan ke induk karena kartu bisa sudah hilang saat data diperbarui.
  lapor: (galat: KodeGalat | null) => void;
  berhasil?: (hasil: Extract<Hasil, { ok: true }>) => void;
  sibukTeks: string;
};

export default function TombolAksi({ aksi, lapor, berhasil, sibukTeks, children, ...tombol }: Props) {
  const { sibuk, jalankan } = useAksi();

  function tekan() {
    lapor(null);
    jalankan(async () => {
      const hasil = await aman(aksi);
      if (!hasil.ok) lapor(hasil.galat);
      return hasil;
    }, berhasil);
  }

  return (
    <button {...tombol} type="button" disabled={sibuk} onClick={tekan}>
      {sibuk ? sibukTeks : children}
    </button>
  );
}
