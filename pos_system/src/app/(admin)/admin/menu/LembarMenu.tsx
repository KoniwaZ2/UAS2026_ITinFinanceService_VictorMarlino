"use client";

import { TrashIcon } from "@phosphor-icons/react";
import { useRef, useState, useTransition } from "react";
import { hapusMenu, tambahMenu, tandaiHabis, ubahMenu } from "@/src/app/(admin)/aksiMenu";
import { aman, fokusGalat, Isian, IsianPanjang, Peringatan, Pilihan } from "@/src/components/Formulir";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import { useBahasa } from "@/src/lib/bahasa";
import { BATAS, KATEGORI, SUB } from "@/src/lib/konstanta";
import type { Kategori, KodeGalat, Menu } from "@/src/lib/tipe";
import FotoMenu from "./FotoMenu";

export default function LembarMenu({ menu, selesai }: { menu?: Menu; selesai: () => void }) {
  const { bahasa, t } = useBahasa();
  const [namaId, setNamaId] = useState(menu?.nama_id ?? "");
  const [namaEn, setNamaEn] = useState(menu?.nama_en ?? "");
  const [ketId, setKetId] = useState(menu?.ket_id ?? "");
  const [ketEn, setKetEn] = useState(menu?.ket_en ?? "");
  const [harga, setHarga] = useState(menu ? String(menu.harga) : "");
  const [kategori, setKategori] = useState<Kategori | "">(menu?.kategori ?? "");
  const [sub, setSub] = useState(menu?.sub ?? "");
  const [jenis, setJenis] = useState(menu?.jenis ?? "");
  const [sedia, setSedia] = useState<"ya" | "tidak">(menu?.habis ? "tidak" : "ya");
  const [dicoba, setDicoba] = useState(false);
  const [galatKirim, setGalatKirim] = useState<KodeGalat | null>(null);
  const [yakinHapus, setYakinHapus] = useState(false);
  const [sibuk, mulai] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  const subs = kategori ? SUB[kategori] : undefined;
  const jenisPilihan = subs?.find((s) => s.kode === sub)?.anak;
  const angka = Number(harga.trim());
  const galat: Record<"namaId" | "namaEn" | "harga" | "kategori" | "sub" | "jenis", KodeGalat | undefined> = {
    namaId: namaId.trim() ? undefined : "nama_wajib",
    namaEn: namaEn.trim() ? undefined : "nama_wajib",
    harga: /^\d+$/.test(harga.trim()) && angka > 0 && angka <= BATAS.harga ? undefined : "harga_tidak_valid",
    kategori: kategori ? undefined : "kategori_tidak_valid",
    sub: subs && !sub ? "sub_tidak_valid" : undefined,
    jenis: jenisPilihan && !jenis ? "sub_tidak_valid" : undefined,
  };
  const tampil: Partial<typeof galat> = dicoba ? galat : {};

  function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk) return;
    setDicoba(true);
    setGalatKirim(null);
    if (!kategori || Object.values(galat).some(Boolean)) {
      fokusGalat(form.current);
      return;
    }
    const data = {
      nama_id: namaId.trim(),
      nama_en: namaEn.trim(),
      ket_id: ketId.trim(),
      ket_en: ketEn.trim(),
      harga: angka,
      kategori,
      sub: sub || null,
      jenis: jenis || null,
    };
    const habis = sedia === "tidak";
    mulai(async () => {
      let hasil = await aman(() => (menu ? ubahMenu(menu.kode, data) : tambahMenu(data)));
      if (hasil.ok && menu && habis !== menu.habis) hasil = await aman(() => tandaiHabis(menu.kode, habis));
      if (!hasil.ok) {
        setGalatKirim(hasil.galat);
        fokusGalat(form.current);
        return;
      }
      selesai();
      beriTahu({ id: `${data.nama_id} disimpan.`, en: `${data.nama_en} saved.` });
    });
  }

  function hapus(target: Menu) {
    mulai(async () => {
      const hasil = await aman(() => hapusMenu(target.kode));
      if (!hasil.ok) {
        setYakinHapus(false);
        setGalatKirim(hasil.galat);
        fokusGalat(form.current);
        return;
      }
      selesai();
      beriTahu({ id: `${target.nama_id} dihapus.`, en: `${target.nama_en} deleted.` });
    });
  }

  return (
    <>
      <Lembar judul={menu ? t("Ubah menu", "Edit item") : t("Tambah menu", "Add item")} tutup={sibuk ? undefined : selesai} tutupLabel={t("Batal", "Cancel")}>
        <form ref={form} className="formulir" noValidate onSubmit={kirim}>
          <div className="pratinjau">
            <FotoMenu foto={menu?.foto} ukuran={88} />
            <p className="redup">{t("Unggah foto belum tersedia.", "Photo upload is not available yet.")}</p>
          </div>
          <Isian label={t("Nama (Indonesia)", "Name (Indonesian)")} lang="id" maxLength={BATAS.namaMenu} value={namaId} onChange={(e) => setNamaId(e.target.value)} galat={tampil.namaId} />
          <Isian label={t("Nama (Inggris)", "Name (English)")} lang="en" maxLength={BATAS.namaMenu} value={namaEn} onChange={(e) => setNamaEn(e.target.value)} galat={tampil.namaEn} />
          <IsianPanjang label={t("Deskripsi (Indonesia)", "Description (Indonesian)")} lang="id" maxLength={BATAS.ketMenu} value={ketId} onChange={(e) => setKetId(e.target.value)} />
          <IsianPanjang label={t("Deskripsi (Inggris)", "Description (English)")} lang="en" maxLength={BATAS.ketMenu} value={ketEn} onChange={(e) => setKetEn(e.target.value)} />
          <Isian label={t("Harga (Rp)", "Price (Rp)")} inputMode="numeric" value={harga} onChange={(e) => setHarga(e.target.value)} galat={tampil.harga} />
          <Pilihan
            judul={t("Kategori", "Category")}
            opsi={(Object.keys(KATEGORI) as Kategori[]).map((k) => [k, KATEGORI[k][bahasa]] as const)}
            nilai={kategori}
            pilih={(k) => { setKategori(k); setSub(""); setJenis(""); }}
            galat={tampil.kategori}
          />
          {subs && (
            <Pilihan
              judul={t("Sub kategori", "Subcategory")}
              opsi={subs.map((s) => [s.kode, s.nama[bahasa]] as const)}
              nilai={sub}
              pilih={(k) => { setSub(k); setJenis(""); }}
              galat={tampil.sub}
            />
          )}
          {jenisPilihan && (
            <Pilihan judul={t("Jenis", "Type")} opsi={jenisPilihan.map((a) => [a.kode, a.nama[bahasa]] as const)} nilai={jenis} pilih={setJenis} galat={tampil.jenis} />
          )}
          {menu && (
            <>
              <Pilihan
                judul={t("Ketersediaan", "Availability")}
                opsi={[["ya", t("Tersedia", "Available")], ["tidak", t("Habis", "Sold out")]]}
                nilai={sedia}
                pilih={setSedia}
              />
              <button type="button" className="garis ikon hapus" disabled={sibuk} onClick={() => setYakinHapus(true)}>
                <TrashIcon size={20} weight="bold" aria-hidden />
                {t("Hapus menu", "Delete item")}
              </button>
            </>
          )}
          <div className="simpan">
            <Peringatan kode={galatKirim} />
            <button type="submit" className="utama" disabled={sibuk}>
              {sibuk ? t("Menyimpan...", "Saving...") : menu ? t("Simpan perubahan", "Save changes") : t("Tambah menu", "Add item")}
            </button>
          </div>
        </form>
      </Lembar>
      {menu && yakinHapus && (
        <Lembar judul={t("Hapus menu ini?", "Delete this item?")} tutup={sibuk ? undefined : () => setYakinHapus(false)} tutupLabel={t("Batal", "Cancel")}>
          <p>
            <strong>{bahasa === "id" ? menu.nama_id : menu.nama_en}</strong>{" "}
            {t("akan hilang dari daftar menu.", "will be removed from the menu.")}
          </p>
          <div className="aksiLembar">
            <button type="button" className="utama" disabled={sibuk} onClick={() => hapus(menu)}>
              {sibuk ? t("Menghapus...", "Deleting...") : t("Ya, hapus", "Yes, delete")}
            </button>
          </div>
        </Lembar>
      )}
    </>
  );
}
