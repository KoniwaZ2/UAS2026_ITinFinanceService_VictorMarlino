"use client";

import { useState } from "react";
import { Peringatan } from "@/src/components/Formulir";
import KepalaHalaman from "@/src/components/KepalaHalaman";
import KetersediaanMenu from "@/src/components/KetersediaanMenu";
import PitaTerputus, { useTerputus } from "@/src/components/PitaTerputus";
import { useBahasa } from "@/src/lib/bahasa";
import { useDataPelayan } from "@/src/lib/berkala";
import { daftarTugas } from "@/src/lib/tugas";
import type { DataPelayan, KodeGalat } from "@/src/lib/tipe";
import LembarMeja from "./LembarMeja";
import LembarPesanan from "./LembarPesanan";
import TabMeja from "./TabMeja";
import TabTugas from "./TabTugas";

export default function Pelayan({ awal, admin }: { awal: DataPelayan; admin: boolean }) {
  const { t } = useBahasa();
  const { data, terputus: gagalAmbil } = useDataPelayan(awal);
  const terputus = useTerputus(gagalAmbil);
  const [tab, setTab] = useState<"tugas" | "meja" | "menu">("tugas");
  const [meja, setMeja] = useState<number | null>(null);
  const [rinci, setRinci] = useState<string | null>(null);
  const [galat, setGalat] = useState<KodeGalat | null>(null);

  const tugas = daftarTugas(data);
  const mejaDipilih = data.meja.find((m) => m.no === meja);
  const pesananDirinci = data.pesanan.find((p) => p.id === rinci);

  return (
    <>
      <main id="isi" className="isiStaf">
        <KepalaHalaman
          judul={t("Pelayan", "Waiter")}
          admin={admin}
          tab={[
            { kode: "tugas", teks: t("Tugas", "Tasks"), angka: tugas.length },
            { kode: "meja", teks: t("Meja", "Tables") },
            { kode: "menu", teks: "Menu" },
          ]}
          aktif={tab}
          pilih={(kode) => {
            setGalat(null);
            setTab(kode);
          }}
        />

        <section hidden={tab !== "tugas"} aria-label={t("Tugas", "Tasks")}>
          <Peringatan kode={galat} />
          <TabTugas data={data} tugas={tugas} lapor={setGalat} bukaMeja={setMeja} bukaPesanan={setRinci} />
        </section>
        <section hidden={tab !== "meja"} aria-label={t("Meja", "Tables")}>
          <TabMeja data={data} bukaMeja={setMeja} />
        </section>
        <section hidden={tab !== "menu"} aria-label="Menu">
          <KetersediaanMenu menu={data.menu} />
        </section>
      </main>
      <PitaTerputus terputus={terputus} />

      {mejaDipilih && (
        <LembarMeja
          key={mejaDipilih.no}
          meja={mejaDipilih}
          pesanan={data.pesanan.filter((p) => p.meja === mejaDipilih.no)}
          tutup={() => setMeja(null)}
        />
      )}
      {pesananDirinci && <LembarPesanan pesanan={pesananDirinci} tutup={() => setRinci(null)} />}
    </>
  );
}
