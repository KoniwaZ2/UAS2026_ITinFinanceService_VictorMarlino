"use client";

import { useState } from "react";
import { Peringatan } from "@/src/components/Formulir";
import KepalaHalaman from "@/src/components/KepalaHalaman";
import KetersediaanMenu from "@/src/components/KetersediaanMenu";
import PitaTerputus, { useTerputus } from "@/src/components/PitaTerputus";
import { useBahasa } from "@/src/lib/bahasa";
import { useDataPelayan } from "@/src/lib/berkala";
import { useGeser } from "@/src/lib/gerak";
import { daftarTugas } from "@/src/lib/tugas";
import type { DataPelayan, KodeGalat, SasaranSesi } from "@/src/lib/tipe";
import { LembarBayar } from "./BayarPelayan";
import LembarMeja from "./LembarMeja";
import LembarPesanan from "./LembarPesanan";
import TabMeja from "./TabMeja";
import TabTugas from "./TabTugas";
import { LembarTutupPaksa } from "./TutupPaksa";

export default function Pelayan({ awal, admin }: { awal: DataPelayan; admin: boolean }) {
  const { t } = useBahasa();
  const { data, terputus: gagalAmbil } = useDataPelayan(awal);
  const terputus = useTerputus(gagalAmbil);
  const [tab, setTab] = useState<"tugas" | "meja" | "menu">("tugas");
  const [meja, setMeja] = useState<number | null>(null);
  const [rinci, setRinci] = useState<string | null>(null);
  const [galat, setGalat] = useState<KodeGalat | null>(null);
  const [bayar, setBayar] = useState<SasaranSesi | null>(null);
  const [paksa, setPaksa] = useState<SasaranSesi | null>(null);
  useGeser(["tugas", "meja", "menu"].indexOf(tab), ".aplikasi.pelayan .isiStaf > section:not([hidden])");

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
          <TabTugas data={data} tugas={tugas} lapor={setGalat} bukaMeja={setMeja} bukaPesanan={setRinci} terima={setBayar} />
        </section>
        <section hidden={tab !== "meja"} aria-label={t("Meja", "Tables")}>
          <TabMeja data={data} bukaMeja={setMeja} terima={setBayar} tutupPaksa={admin ? setPaksa : undefined} />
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
          terima={() => setBayar({ meja: mejaDipilih.no })}
          tutupPaksa={admin ? () => setPaksa({ meja: mejaDipilih.no }) : undefined}
        />
      )}
      {pesananDirinci && <LembarPesanan pesanan={pesananDirinci} tutup={() => setRinci(null)} />}
      {bayar && <LembarBayar data={data} sasaran={bayar} tutup={() => setBayar(null)} />}
      {admin && paksa && (
        <LembarTutupPaksa
          data={data}
          sasaran={paksa}
          tutup={() => setPaksa(null)}
          selesai={() => {
            setPaksa(null);
            setMeja(null);
          }}
        />
      )}
    </>
  );
}
