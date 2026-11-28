import { useLayoutEffect, useRef, useState } from "react";

// Lembar yang terbuka dari daftar: "baru" untuk tambah, selain itu kunci barisnya.
export function useLembar() {
  const [buka, setBuka] = useState<string | null>(null);
  const pemicu = useRef<HTMLElement | null>(null);
  const tombolTambah = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => () => setBuka(null), []);

  return {
    buka,
    tombolTambah,
    mulai: (kunci: string, el: HTMLElement) => {
      pemicu.current = el;
      setBuka(kunci);
    },
    selesai: () => {
      setBuka(null);
      // Bila baris pemicunya sudah hilang, fokus pindah ke tombol tambah.
      setTimeout(() => (pemicu.current?.isConnected ? pemicu.current : tombolTambah.current)?.focus());
    },
  };
}
