"use client";

import { QrCodeIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "@/src/lib/bahasa";
import { tujuanSah } from "@/src/lib/validasi";
import Lembar from "./Lembar";

// Hanya jalurnya yang dipakai, jadi QR dari alamat lain tidak bisa membawa pengguna keluar situs.
function jalurDariQr(isi: string) {
  try {
    return tujuanSah(new URL(isi).pathname);
  } catch {
    return null;
  }
}

function Kamera() {
  const { t } = useBahasa();
  const video = useRef<HTMLVideoElement>(null);
  const [gagal, setGagal] = useState<"izin" | "kamera" | null>(null);
  const [asing, setAsing] = useState(false);

  useEffect(() => {
    let batal = false;
    let aliran: MediaStream | undefined;
    let jeda: number | undefined;

    async function mulai() {
      try {
        const [{ default: jsQR }, kamera] = await Promise.all([
          import("jsqr"),
          // Resolusi bawaan (sering 640x480) terlalu kecil untuk membaca QR dari jarak wajar.
          navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
            audio: false,
          }),
        ]);
        aliran = kamera;
        const layar = video.current;
        if (batal || !layar) {
          kamera.getTracks().forEach((jalur) => jalur.stop());
          return;
        }
        layar.srcObject = kamera;
        await layar.play();

        const kanvas = document.createElement("canvas");
        const gambar = kanvas.getContext("2d", { willReadFrequently: true })!;
        const baca = () => {
          if (batal) return;
          const { videoWidth: lebar, videoHeight: tinggi } = layar;
          if (lebar) {
            // Hanya bagian tengah persegi yang dibaca, sama dengan yang terlihat di layar.
            const sisi = Math.min(lebar, tinggi);
            kanvas.width = kanvas.height = Math.min(sisi, 800);
            gambar.drawImage(layar, (lebar - sisi) / 2, (tinggi - sisi) / 2, sisi, sisi, 0, 0, kanvas.width, kanvas.height);
            const { data, width, height } = gambar.getImageData(0, 0, kanvas.width, kanvas.height);
            const hasil = jsQR(data, width, height);
            if (hasil) {
              const jalur = jalurDariQr(hasil.data);
              if (jalur) {
                window.location.assign(jalur);
                return;
              }
              setAsing(true);
            }
          }
          jeda = window.setTimeout(baca, 100);
        };
        baca();
      } catch (e) {
        if (!batal) setGagal(e instanceof DOMException && e.name === "NotAllowedError" ? "izin" : "kamera");
      }
    }
    mulai();

    return () => {
      batal = true;
      window.clearTimeout(jeda);
      aliran?.getTracks().forEach((jalur) => jalur.stop());
    };
  }, []);

  if (gagal) {
    return (
      <p role="alert">
        {gagal === "izin"
          ? t("Izin kamera ditolak. Izinkan kamera di pengaturan peramban, atau scan QR dengan aplikasi kamera HP.", "Camera access was denied. Allow it in your browser settings, or scan the QR with your phone camera app.")
          : t("Kamera tidak bisa dibuka. Scan QR dengan aplikasi kamera HP.", "The camera could not be opened. Scan the QR with your phone camera app.")}
      </p>
    );
  }

  return (
    <>
      <video ref={video} className="pindaiVideo" muted playsInline aria-label={t("Gambar kamera", "Camera view")} />
      <p role="status">
        {asing
          ? t("QR ini bukan QR meja atau bawa pulang kami.", "This is not one of our table or take away QR codes.")
          : t("Arahkan ke QR dan tunggu beberapa saat, jangan bergerak.", "Point at the QR, wait a moment and hold still.")}
      </p>
    </>
  );
}

export default function PindaiQr() {
  const { t } = useBahasa();
  const [buka, setBuka] = useState(false);

  return (
    <>
      <button type="button" className="utama ikon pindaiTombol" aria-haspopup="dialog" onClick={() => setBuka(true)}>
        <QrCodeIcon size={22} weight="bold" aria-hidden />
        {t("Scan QR", "Scan QR")}
      </button>
      {buka && (
        <Lembar judul={t("Scan QR", "Scan QR")} tutup={() => setBuka(false)}>
          <Kamera />
        </Lembar>
      )}
    </>
  );
}
