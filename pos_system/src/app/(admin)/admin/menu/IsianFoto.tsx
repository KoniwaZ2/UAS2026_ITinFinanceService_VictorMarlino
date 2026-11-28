"use client";

import { CameraIcon, TrashIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "@/src/lib/bahasa";
import { BATAS } from "@/src/lib/konstanta";
import { PESAN_GALAT } from "@/src/lib/pesanGalat";
import type { KodeGalat } from "@/src/lib/tipe";
import FotoMenu from "./FotoMenu";

export type UbahanFoto = { berkas: Blob; url: string } | "hapus" | null;

const SISI_MAKS = 1200;
const MUTU = [0.82, 0.65, 0.5];

async function kecilkan(berkas: File): Promise<Blob | KodeGalat> {
  if (berkas.type && !berkas.type.startsWith("image/")) return "foto_tidak_valid";
  const url = URL.createObjectURL(berkas);
  try {
    // <img> menerapkan orientasi EXIF, juga saat digambar ke canvas.
    const gambar = new Image();
    await new Promise((berhasil, gagal) => {
      gambar.onload = berhasil;
      gambar.onerror = gagal;
      gambar.src = url;
    });
    const skala = Math.min(1, SISI_MAKS / Math.max(gambar.naturalWidth, gambar.naturalHeight));
    const kanvas = document.createElement("canvas");
    kanvas.width = Math.round(gambar.naturalWidth * skala);
    kanvas.height = Math.round(gambar.naturalHeight * skala);
    const konteks = kanvas.getContext("2d");
    if (!konteks || !kanvas.width || !kanvas.height) return "foto_tidak_valid";
    konteks.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);

    const ekspor = (tipe: string, mutu: number) => new Promise<Blob | null>((selesai) => kanvas.toBlob(selesai, tipe, mutu));
    let tipe = "image/webp";
    for (const mutu of MUTU) {
      let hasil = await ekspor(tipe, mutu);
      // Peramban yang tidak bisa mengekspor WebP memberi PNG. JPEG butuh latar putih.
      if (tipe === "image/webp" && hasil?.type !== tipe) {
        tipe = "image/jpeg";
        konteks.globalCompositeOperation = "destination-over";
        konteks.fillStyle = "#fff";
        konteks.fillRect(0, 0, kanvas.width, kanvas.height);
        hasil = await ekspor(tipe, mutu);
      }
      if (!hasil) return "foto_tidak_valid";
      if (hasil.size <= BATAS.fotoByte) return hasil;
    }
    return "foto_terlalu_besar";
  } catch {
    return "foto_tidak_valid";
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Props = {
  foto: string | null;
  ubahan: UbahanFoto;
  ubah: (ubahan: UbahanFoto) => void;
  memproses: boolean;
  setMemproses: (memproses: boolean) => void;
  terkunci: boolean;
};

export default function IsianFoto({ foto, ubahan, ubah, memproses, setMemproses, terkunci }: Props) {
  const { bahasa, t } = useBahasa();
  const [galat, setGalat] = useState<KodeGalat | null>(null);
  const masukan = useRef<HTMLInputElement>(null);
  const baru = ubahan === "hapus" ? undefined : ubahan?.url;
  const tampil = ubahan === "hapus" ? null : (baru ?? foto);

  useEffect(() => () => {
    if (baru) URL.revokeObjectURL(baru);
  }, [baru]);

  async function pilih(e: React.ChangeEvent<HTMLInputElement>) {
    const berkas = e.target.files?.[0];
    // Agar berkas yang sama bisa dipilih lagi.
    e.target.value = "";
    if (!berkas) return;
    setGalat(null);
    setMemproses(true);
    const hasil = await kecilkan(berkas);
    setMemproses(false);
    if (typeof hasil === "string") setGalat(hasil);
    else ubah({ berkas: hasil, url: URL.createObjectURL(hasil) });
  }

  return (
    <fieldset className="isianFoto" aria-busy={memproses}>
      <legend>{t("Foto", "Photo")}</legend>
      <div className="pratinjau">
        <FotoMenu foto={tampil} ukuran={88} />
        <div className="aksiFoto">
          <button type="button" className="garis ikon" disabled={terkunci} onClick={() => !memproses && masukan.current?.click()}>
            <CameraIcon size={20} weight="bold" aria-hidden />
            {tampil ? t("Ganti foto", "Change photo") : t("Pilih foto", "Choose photo")}
          </button>
          {ubahan ? (
            <button type="button" className="garis" disabled={terkunci} onClick={() => { setGalat(null); ubah(null); }}>
              {t("Batalkan", "Undo")}
            </button>
          ) : (
            foto && (
              <button type="button" className="garis ikon" disabled={terkunci} onClick={() => { setGalat(null); ubah("hapus"); }}>
                <TrashIcon size={20} weight="bold" aria-hidden />
                {t("Hapus foto", "Remove photo")}
              </button>
            )
          )}
        </div>
      </div>
      <input ref={masukan} type="file" accept="image/*" hidden onChange={pilih} />
      <p className="redup" role="status">
        {memproses
          ? t("Menyiapkan foto...", "Preparing photo...")
          : ubahan === "hapus"
            ? t("Foto dihapus setelah disimpan.", "The photo is removed once you save.")
            : ubahan
              ? t("Foto baru dipakai setelah disimpan.", "The new photo applies once you save.")
              : !foto && t("Belum ada foto.", "No photo yet.")}
      </p>
      {galat && (
        <p className="galat" role="alert">
          <WarningCircleIcon size={18} weight="bold" aria-hidden />
          {PESAN_GALAT[galat][bahasa]}
        </p>
      )}
    </fieldset>
  );
}
