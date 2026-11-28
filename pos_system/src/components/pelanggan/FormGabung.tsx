"use client";

import { useState } from "react";
import { gabung } from "@/src/app/meja/aksi";
import { fokusGalat, Isian, Peringatan } from "@/src/components/Formulir";
import { useBahasa } from "@/src/lib/bahasa";
import { BATAS } from "@/src/lib/konstanta";
import type { Jalur, KodeGalat } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";

const GALAT_NAMA: KodeGalat[] = ["nama_wajib", "nama_terlalu_panjang", "nama_dipakai"];

export default function FormGabung({ jalur, pax }: { jalur: Jalur; pax: number }) {
  const { t } = useBahasa();
  const [nama, setNama] = useState("");
  const { sibuk, galat, setGalat, jalankan } = useAksi();
  const diIsian = galat && GALAT_NAMA.includes(galat) ? galat : undefined;

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!nama.trim()) {
      setGalat("nama_wajib");
      fokusGalat(form);
      return;
    }
    jalankan(() => gabung(jalur, nama));
  }

  return (
    <form className="formulir" noValidate onSubmit={kirim}>
      <Isian
        label={t("Nama panggilan", "Your name")}
        data-fokus
        required
        autoComplete="given-name"
        maxLength={BATAS.namaTamu}
        value={nama}
        galat={diIsian}
        bantuan={
          jalur.jenis === "dine_in"
            ? t(
                `Paling banyak ${pax} HP bisa bergabung ke meja ini, sesuai jumlah orang dari pelayan.`,
                `Up to ${pax} ${pax === 1 ? "phone" : "phones"} can join this table, as set by the waiter.`,
              )
            : undefined
        }
        onChange={(e) => {
          setNama(e.target.value);
          setGalat(null);
        }}
      />
      <Peringatan kode={diIsian ? null : galat} />
      <button type="submit" className="utama" disabled={sibuk}>
        {sibuk ? t("Bergabung...", "Joining...") : t("Lihat menu", "See the menu")}
      </button>
    </form>
  );
}
