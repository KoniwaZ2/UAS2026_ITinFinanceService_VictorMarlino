"use client";

import { ImageIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import { fotoTampil } from "@/src/lib/format";

export default function Foto({ foto, alt = "", ukuran }: { foto?: string | null; alt?: string; ukuran: string }) {
  const [gagal, setGagal] = useState<string | null>(null);
  return (
    <span className="foto">
      {fotoTampil(foto) && gagal !== foto ? (
        <Image src={foto} alt={alt} fill sizes={ukuran} onError={() => setGagal(foto)} />
      ) : (
        <ImageIcon size={28} aria-hidden />
      )}
    </span>
  );
}
