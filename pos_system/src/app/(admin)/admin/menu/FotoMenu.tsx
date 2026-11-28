"use client";

import { ImageIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import { fotoTampil } from "@/src/lib/format";

export default function FotoMenu({ foto, ukuran }: { foto?: string | null; ukuran: number }) {
  const [gagal, setGagal] = useState<string | null>(null);
  return (
    <span className="foto" style={{ width: ukuran }}>
      {fotoTampil(foto) && gagal !== foto ? (
        <Image src={foto} alt="" fill sizes={`${ukuran}px`} onError={() => setGagal(foto)} />
      ) : (
        <ImageIcon size={24} weight="bold" aria-hidden />
      )}
    </span>
  );
}
