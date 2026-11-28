"use client";

import { useState } from "react";
import PilihBahasa from "@/src/components/PilihBahasa";
import PitaTerputus, { useTerputus } from "@/src/components/PitaTerputus";
import TidakBerlaku from "@/src/components/TidakBerlaku";
import { useBahasa } from "@/src/lib/bahasa";
import { useKeadaanPelanggan } from "@/src/lib/berkala";
import { ALAMAT, NAMA_RESTO } from "@/src/lib/konstanta";
import type { JenisSesi, KeadaanPelanggan } from "@/src/lib/tipe";
import AwalBawaPulang from "./AwalBawaPulang";
import BayarBerhasil from "./BayarBerhasil";
import { GambarHeader, LogoResto } from "./Merek";
import Pesan from "./Pesan";

type Props = { jenis: JenisSesi; kode: string; awal: KeadaanPelanggan; namaAkun: string | null };

export default function HalamanPelanggan({ jenis, kode, awal, namaAkun }: Props) {
  const { data, terputus: gagalAmbil } = useKeadaanPelanggan({ jenis, kode }, awal);
  const terputus = useTerputus(gagalAmbil);

  // Ucapan penutup dipertahankan sampai halaman dimuat ulang, juga bila meja sudah diaktifkan lagi.
  const [lalu, setLalu] = useState(data);
  const [selesai, setSelesai] = useState<{ jumlah: number } | null>(null);
  if (lalu !== data) {
    setLalu(data);
    if (!selesai && data.keadaan === "tertutup" && data.dibayar) {
      setSelesai({ jumlah: lalu.keadaan === "bergabung" ? lalu.tagihan : 0 });
    }
  }

  if (selesai) {
    return (
      <div className="aplikasi pelanggan">
        <div className="kolom layarLanjut layarSelesai">
          <PilihBahasa ringkas />
          <BayarBerhasil jumlah={selesai.jumlah} selesai />
        </div>
      </div>
    );
  }
  if (data.keadaan === "tertutup" || data.keadaan === "tidak_dikenal") return <TidakBerlaku />;

  return (
    <div className="aplikasi pelanggan" data-terputus={terputus}>
      <PitaTerputus terputus={terputus} />
      <Isi data={data} jenis={jenis} kode={kode} namaAkun={namaAkun} />
    </div>
  );
}

type DataTampil = Exclude<KeadaanPelanggan, { keadaan: "tertutup" | "tidak_dikenal" }>;

function Isi({ data, jenis, kode, namaAkun }: { data: DataTampil } & Omit<Props, "awal">) {
  const { t } = useBahasa();

  switch (data.keadaan) {
    case "tidak_aktif":
      return (
        <Pemberitahuan judul={t(`Meja ${data.meja} belum aktif`, `Table ${data.meja} is not active yet`)}>
          {t("Minta pelayan mengaktifkan meja ini. Menu terbuka sendiri setelah meja aktif.", "Ask a waiter to activate this table. The menu opens by itself once it is active.")}
        </Pemberitahuan>
      );
    default:
      return jenis === "take_away" && data.keadaan !== "bergabung" ? (
        <AwalBawaPulang data={data} jalur={{ jenis, kode }} namaAkun={namaAkun} />
      ) : (
        <Pesan data={data} jalur={{ jenis, kode }} namaAkun={namaAkun} />
      );
  }
}

function Pemberitahuan({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <main id="isi" className="kolom pemberitahuan">
      <div className="spanduk">
        <PilihBahasa ringkas />
        <GambarHeader />
        <p className="namaPanel">{NAMA_RESTO}</p>
        <p className="alamatPanel">{ALAMAT}</p>
      </div>
      <div className="kartuResto">
        <LogoResto />
        <div>
          <strong>{NAMA_RESTO}</strong>
          <small>{ALAMAT}</small>
        </div>
      </div>
      <div className="isiPemberitahuan" role="status">
        <h1>{judul}</h1>
        <p>{children}</p>
      </div>
    </main>
  );
}
