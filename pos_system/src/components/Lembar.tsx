"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { useBahasa } from "@/src/lib/bahasa";

type Props = {
  judul: string;
  tutup?: () => void;
  tutupLabel?: string;
  children: React.ReactNode;
};

export default function Lembar({ judul, tutup, tutupLabel, children }: Props) {
  const { t } = useBahasa();
  const idJudul = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const dilepas = useRef(false);
  const tekanDiLuar = useRef(false);

  // Dialog harus ditutup saat halaman disembunyikan (Activity), kalau tidak halaman lain ikut terkunci.
  // close() juga mengembalikan fokus ke pemicunya.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dilepas.current = false;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-fokus]")?.focus();
    return () => {
      dilepas.current = true;
      dialog.close();
    };
  }, []);

  // Latar belakang dan padding sama-sama bertarget dialog, jadi posisinya yang dibandingkan.
  function diLuar(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target !== e.currentTarget) return false;
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }

  return (
    <dialog
      ref={ref}
      className="lembar"
      aria-labelledby={idJudul}
      onPointerDown={(e) => {
        tekanDiLuar.current = diLuar(e);
      }}
      onClick={(e) => {
        if (tekanDiLuar.current && diLuar(e)) tutup?.();
      }}
      onCancel={(e) => {
        if (e.target === e.currentTarget && !tutup) e.preventDefault();
      }}
      onClose={(e) => {
        if (dilepas.current || e.currentTarget.open) return;
        if (tutup) tutup();
        else e.currentTarget.showModal();
      }}
    >
      <header>
        <h2 id={idJudul}>{judul}</h2>
        {tutup && (
          <button type="button" className="garis" onClick={tutup}>
            {tutupLabel ?? t("Tutup", "Close")}
          </button>
        )}
      </header>
      {children}
    </dialog>
  );
}
