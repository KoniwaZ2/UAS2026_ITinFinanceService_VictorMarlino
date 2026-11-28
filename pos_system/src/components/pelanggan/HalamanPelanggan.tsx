"use client";

import PilihBahasa from "@/src/components/PilihBahasa";
import PitaTerputus, { useTerputus } from "@/src/components/PitaTerputus";
import { useBahasa } from "@/src/lib/bahasa";
import { useKeadaanPelanggan } from "@/src/lib/berkala";
import { ALAMAT, NAMA_RESTO } from "@/src/lib/konstanta";
import type { JenisSesi, KeadaanPelanggan } from "@/src/lib/tipe";
import AwalBawaPulang from "./AwalBawaPulang";
import Pesan from "./Pesan";

type Props = { jenis: JenisSesi; kode: string; awal: KeadaanPelanggan };

export default function HalamanPelanggan({ jenis, kode, awal }: Props) {
  const { data, terputus: gagalAmbil } = useKeadaanPelanggan({ jenis, kode }, awal);
  // Kode yang bentuknya salah dijawab 404 oleh api, itu bukan koneksi terputus.
  const terputus = useTerputus(gagalAmbil && data.keadaan !== "tidak_dikenal");

  return (
    <div className="aplikasi pelanggan" data-terputus={terputus}>
      <PitaTerputus terputus={terputus} />
      <Isi data={data} jenis={jenis} kode={kode} />
    </div>
  );
}

function Isi({ data, jenis, kode }: { data: KeadaanPelanggan; jenis: JenisSesi; kode: string }) {
  const { t } = useBahasa();

  switch (data.keadaan) {
    case "tidak_dikenal":
      return (
        <Pemberitahuan judul={t("QR tidak dikenal", "QR code not recognised")}>
          {t("Scan ulang QR atau tanya pelayan.", "Scan the QR code again or ask a waiter.")}
        </Pemberitahuan>
      );
    case "tidak_aktif":
      return (
        <Pemberitahuan judul={t(`Meja ${data.meja} belum aktif`, `Table ${data.meja} is not active yet`)}>
          {t("Minta pelayan mengaktifkan meja ini. Menu terbuka sendiri setelah meja aktif.", "Ask a waiter to activate this table. The menu opens by itself once it is active.")}
        </Pemberitahuan>
      );
    case "tertutup":
      return (
        <Pemberitahuan judul={t(`Pesanan ${data.kodeAmbil} sudah ditutup`, `Order ${data.kodeAmbil} is closed`)}>
          {t("QR ini tidak bisa dipakai lagi. Untuk memesan lagi, minta QR baru kepada pelayan.", "This QR code can no longer be used. Ask a waiter for a new one to order again.")}
        </Pemberitahuan>
      );
    default:
      return jenis === "take_away" && data.keadaan !== "bergabung" ? (
        <AwalBawaPulang data={data} jalur={{ jenis, kode }} />
      ) : (
        <Pesan data={data} jalur={{ jenis, kode }} />
      );
  }
}

function Pemberitahuan({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <main id="isi" className="kolom pemberitahuan">
      <div className="spanduk">
        <PilihBahasa ringkas />
        <p className="namaPanel">{NAMA_RESTO}</p>
        <p className="alamatPanel">{ALAMAT}</p>
      </div>
      <div className="kartuResto">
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
