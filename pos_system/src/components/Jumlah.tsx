"use client";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useBahasa } from "@/src/lib/bahasa";

type Props = {
  nilai: number;
  untuk: string;
  kurang: () => void;
  tambah: () => void;
  minimalTercapai?: boolean;
  penuh?: boolean;
};

export default function Jumlah({ nilai, untuk, kurang, tambah, minimalTercapai, penuh }: Props) {
  const { t } = useBahasa();
  return (
    <div className="jumlah" role="group" aria-label={untuk}>
      <button type="button" aria-label={t(`Kurangi ${untuk}`, `Decrease ${untuk}`)} disabled={minimalTercapai} onClick={kurang}>
        <MinusIcon size={18} weight="bold" aria-hidden />
      </button>
      <span aria-live="polite">{nilai}</span>
      <button type="button" aria-label={t(`Tambah ${untuk}`, `Increase ${untuk}`)} disabled={penuh} onClick={tambah}>
        <PlusIcon size={18} weight="bold" aria-hidden />
      </button>
    </div>
  );
}
