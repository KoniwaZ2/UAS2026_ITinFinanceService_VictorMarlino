"use client";

import { useEffect, useRef } from "react";

export default function Lembar({ judul, tutup, tutupLabel, children }: { judul: string; tutup?: () => void; tutupLabel?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="lembar"
      aria-label={judul}
      onCancel={(e) => !tutup && e.preventDefault()}
      onClose={() => (tutup ? tutup() : ref.current?.showModal())}
    >
      <header>
        <h2>{judul}</h2>
        {tutup && <button className="garis" onClick={tutup}>{tutupLabel}</button>}
      </header>
      {children}
    </dialog>
  );
}
