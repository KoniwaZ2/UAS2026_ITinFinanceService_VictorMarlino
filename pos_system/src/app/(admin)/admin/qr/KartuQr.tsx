"use client";

import { PlusIcon, PrinterIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { useState, useSyncExternalStore } from "react";
import { tambahMeja } from "@/src/app/(admin)/aksiMejaAdmin";
import { KotakCari } from "@/src/components/CariSaring";
import { Peringatan } from "@/src/components/Formulir";
import GambarQr from "@/src/components/GambarQr";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import { useBahasa } from "@/src/lib/bahasa";
import { mengandung } from "@/src/lib/format";
import { NAMA_RESTO } from "@/src/lib/konstanta";
import type { Meja } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";

const HOST_LOKAL = /^(localhost|127\.0\.0\.1|\[::1\])$/;
const diam = () => () => {};

export default function KartuQr({ meja }: { meja: Meja[] }) {
  const { t } = useBahasa();
  const [cari, setCari] = useState("");
  const [tambah, setTambah] = useState(false);
  const { sibuk, galat, setGalat, jalankan } = useAksi();
  const nomorBaru = Math.max(0, ...meja.map((m) => m.no)) + 1;
  const asal = useSyncExternalStore(diam, () => window.location.origin, () => "");
  const lokal = asal !== "" && HOST_LOKAL.test(new URL(asal).hostname);
  const daftar = meja.filter((m) => mengandung([`Meja ${m.no}`, `Table ${m.no}`], cari));

  function simpan() {
    const nomor = nomorBaru;
    jalankan(tambahMeja, () => {
      setTambah(false);
      setCari("");
      beriTahu({ id: `Meja ${nomor} ditambahkan.`, en: `Table ${nomor} added.` });
    });
  }

  return (
    <div className="halamanQr">
      <h2 className="sr-only">{t("QR meja", "Table QR codes")}</h2>

      <div className="alatQr">
        <div className="jumlahMeja">
          <p>{t(`Jumlah meja: ${meja.length}`, `Tables: ${meja.length}`)}</p>
          <button
            type="button"
            className="garis ikon"
            aria-haspopup="dialog"
            onClick={() => {
              setGalat(null);
              setTambah(true);
            }}
          >
            <PlusIcon size={20} weight="bold" aria-hidden />
            {t("Tambah meja", "Add table")}
          </button>
        </div>
        <div className="cariSaring">
          <div className="barisCari">
            <KotakCari petunjuk={t("Cari nomor meja", "Search table number")} cari={cari} setCari={setCari} />
            <button type="button" className="utama ikon" disabled={!asal || daftar.length === 0} onClick={() => window.print()}>
              <PrinterIcon size={20} weight="bold" aria-hidden />
              {t("Cetak", "Print")} ({daftar.length})
            </button>
          </div>
        </div>
        {lokal && (
          <div className="peringatan" role="alert">
            <WarningCircleIcon size={20} weight="bold" aria-hidden />
            <p>
              {t(
                "Halaman ini dibuka lewat localhost, jadi QR yang dicetak tidak bisa dibuka dari HP. Buka lewat alamat jaringan atau domain, lalu cetak.",
                "This page is open on localhost, so printed QR codes will not open on phones. Open it through the network address or domain, then print.",
              )}
            </p>
          </div>
        )}
        {asal && <p className="alamatQr redup">{t("Alamat di dalam QR", "Address inside the QR codes")}: {asal}</p>}
      </div>

      {daftar.length === 0 && (
        <p className="kosong redup">
          {meja.length
            ? t(`Tidak ada meja yang cocok dengan "${cari.trim()}". Coba nomor lain.`, `No table matches "${cari.trim()}". Try another number.`)
            : t("Belum ada meja terdaftar.", "No tables are registered yet.")}
        </p>
      )}

      <ul className="kartuQr">
        {daftar.map((m) => (
          <li key={m.no}>
            <p className="restoQr">{NAMA_RESTO}</p>
            <h3>
              Meja {m.no}
              <span lang="en">Table {m.no}</span>
            </h3>
            <GambarQr isi={asal && `${asal}/meja/${m.kode_qr}`} label={t(`QR meja ${m.no}`, `QR code for table ${m.no}`)} />
            <p className="ajakan" lang="id">
              <strong>Scan untuk memesan</strong>
            </p>
            <p className="ajakan" lang="en">Scan to order</p>
          </li>
        ))}
      </ul>

      {tambah && (
        <Lembar judul={t(`Tambah meja ${nomorBaru}?`, `Add table ${nomorBaru}?`)} tutup={sibuk ? undefined : () => setTambah(false)} tutupLabel={t("Batal", "Cancel")}>
          <p>
            {t(
              "Meja baru mendapat QR tetap sendiri. Cetak QR-nya setelah ditambahkan. Meja tidak bisa dihapus dari halaman ini.",
              "The new table gets its own permanent QR. Print it after adding. Tables cannot be removed from this page.",
            )}
          </p>
          <Peringatan kode={galat} />
          <div className="aksiLembar">
            <button type="button" className="utama" disabled={sibuk} onClick={simpan}>
              {sibuk ? t("Menambahkan...", "Adding...") : t("Ya, tambah", "Yes, add")}
            </button>
          </div>
        </Lembar>
      )}
    </div>
  );
}
