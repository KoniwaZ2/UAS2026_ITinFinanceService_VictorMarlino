"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useBahasa } from "@/src/lib/bahasa";
import { useMeluncur } from "@/src/lib/gerak";

type Tab<K extends string> = { kode: K; teks: string; angka?: number };

type Props<K extends string> = {
  judul: string;
  admin: boolean;
  tab: readonly Tab<K>[];
  aktif: K;
  pilih: (kode: K) => void;
};

export default function KepalaHalaman<K extends string>({ judul, admin, tab, aktif, pilih }: Props<K>) {
  const { t } = useBahasa();
  const daftarTab = useMeluncur<HTMLDivElement>();
  return (
    <>
      <div className="judulStaf">
        <h1>{judul}</h1>
        {admin && (
          <Link href="/admin" className="tombol garis">
            <ArrowLeftIcon size={18} weight="bold" aria-hidden />
            {t("Kembali ke admin", "Back to admin")}
          </Link>
        )}
      </div>
      <div ref={daftarTab} className="tabAtas meluncur" role="group" aria-label={t("Tampilkan", "Show")}>
        {tab.map((x) => (
          <button key={x.kode} type="button" aria-pressed={aktif === x.kode} onClick={() => pilih(x.kode)}>
            {x.teks}
            {!!x.angka && <b>{x.angka}</b>}
          </button>
        ))}
      </div>
    </>
  );
}
