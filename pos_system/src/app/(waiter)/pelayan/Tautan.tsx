"use client";

import { ArrowSquareOutIcon, CopyIcon } from "@phosphor-icons/react";
import { useId, useRef, useState } from "react";
import GambarQr from "@/src/components/GambarQr";
import { useBahasa } from "@/src/lib/bahasa";

export default function Tautan({ jalan }: { jalan: string }) {
  const { t } = useBahasa();
  const id = useId();
  const isian = useRef<HTMLInputElement>(null);
  const [hasil, setHasil] = useState<"disalin" | "manual" | null>(null);
  const url = window.location.origin + jalan;

  async function salin() {
    try {
      await navigator.clipboard.writeText(url);
      setHasil("disalin");
    } catch {
      // Clipboard hanya tersedia di https atau localhost.
      isian.current?.select();
      setHasil("manual");
    }
  }

  return (
    <div className="tautanQr">
      <GambarQr isi={url} label={t("QR tautan pelanggan", "Customer link QR code")} />
      <label htmlFor={id}>{t("Tautan pelanggan", "Customer link")}</label>
      <input ref={isian} id={id} readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
      <div className="aksiLembar">
        <a className="tombol garis" href={jalan} target="_blank" rel="noopener">
          <ArrowSquareOutIcon size={18} weight="bold" aria-hidden />
          {t("Buka", "Open")}
        </a>
        <button type="button" className="garis ikon" onClick={salin}>
          <CopyIcon size={18} weight="bold" aria-hidden />
          {t("Salin", "Copy")}
        </button>
      </div>
      <p role="status">
        {hasil === "disalin" && t("Tautan disalin.", "Link copied.")}
        {hasil === "manual" && t("Tidak bisa menyalin otomatis. Salin teks yang terpilih.", "Could not copy automatically. Copy the selected text.")}
      </p>
    </div>
  );
}
