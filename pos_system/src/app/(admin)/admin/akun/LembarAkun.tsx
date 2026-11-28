"use client";

import { KeyIcon } from "@phosphor-icons/react";
import { useId, useRef, useState, useTransition } from "react";
import { aturSandi, tambahAkun, ubahAkun } from "@/src/app/(admin)/aksiAkun";
import { aman, fokusGalat, Isian, IsianSandi, Peringatan, Pilihan } from "@/src/components/Formulir";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import { useBahasa } from "@/src/lib/bahasa";
import { BATAS } from "@/src/lib/konstanta";
import type { KodeGalat, Peran, Staf } from "@/src/lib/tipe";
import { bacaPengguna, sandiSah } from "@/src/lib/validasi";
import { KODE_PERAN, PERAN } from "./peran";

type Props = { daftar: Staf[]; akun?: Staf; sendiri: boolean; selesai: () => void };

export default function LembarAkun({ daftar, akun, sendiri, selesai }: Props) {
  const { bahasa, t } = useBahasa();
  const [nama, setNama] = useState(akun?.nama ?? "");
  const [pengguna, setPengguna] = useState(akun?.pengguna ?? "");
  const [peran, setPeran] = useState<Peran | "">(akun?.peran ?? "");
  const [status, setStatus] = useState<"aktif" | "mati">(akun && !akun.aktif ? "mati" : "aktif");
  const [dicoba, setDicoba] = useState(false);
  const [galatSandi, setGalatSandi] = useState<KodeGalat>();
  const [galatKirim, setGalatKirim] = useState<KodeGalat | null>(null);
  const [bukaSandi, setBukaSandi] = useState(false);
  const [tanya, setTanya] = useState(false);
  const [sibuk, mulai] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const idAlasan = useId();

  const terkunci =
    !!akun && akun.peran === "admin" && akun.aktif && !daftar.some((a) => a.id !== akun.id && a.peran === "admin" && a.aktif);
  const kunci = bacaPengguna(pengguna);
  const kembar = daftar.some((a) => a.id !== akun?.id && a.pengguna === kunci) || galatKirim === "pengguna_dipakai";
  const galat: Record<"nama" | "pengguna" | "peran", KodeGalat | undefined> = {
    nama: nama.trim() ? undefined : "nama_wajib",
    pengguna: !kunci ? "pengguna_tidak_valid" : kembar ? "pengguna_dipakai" : undefined,
    peran: peran ? undefined : "peran_tidak_valid",
  };
  const tampil: Partial<typeof galat> = dicoba ? galat : {};
  // Galat yang punya isian sendiri ditampilkan di bawah isiannya.
  const galatUmum = galatKirim === "pengguna_dipakai" || galatKirim?.startsWith("sandi_") ? null : galatKirim;

  function gagalKirim(kode: KodeGalat) {
    if (kode.startsWith("sandi_")) setGalatSandi(kode);
    setGalatKirim(kode);
    fokusGalat(form.current);
  }

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sibuk) return;
    // Sandi hanya lewat FormData, tidak pernah sebagai argumen string.
    const data = new FormData(e.currentTarget);
    const sandiKurang = !akun && !sandiSah(data.get("sandi"));
    setDicoba(true);
    setGalatSandi(sandiKurang ? "sandi_tidak_valid" : undefined);
    setGalatKirim(null);
    const ditolak = !nama.trim() || !kunci || !peran || daftar.some((a) => a.id !== akun?.id && a.pengguna === kunci);
    if (ditolak || sandiKurang) {
      fokusGalat(form.current);
      return;
    }
    // Admin yang melepas aksesnya sendiri langsung terlempar dari halaman ini.
    if (sendiri && (peran !== "admin" || status === "mati")) return setTanya(true);
    simpan(data, kunci, peran);
  }

  function simpan(data: FormData, kunci: string, peran: Peran) {
    const namaBaru = nama.trim();
    data.set("nama", namaBaru);
    data.set("pengguna", kunci);
    data.set("peran", peran);
    mulai(async () => {
      const hasil = await aman(() =>
        akun ? ubahAkun(akun.id, { nama: namaBaru, pengguna: kunci, peran, aktif: status === "aktif" }) : tambahAkun(null, data),
      );
      if (!hasil.ok) return gagalKirim(hasil.galat);
      selesai();
      beriTahu({ id: `Akun ${namaBaru} disimpan.`, en: `${namaBaru}'s account saved.` });
    });
  }

  return (
    <>
      <Lembar judul={akun ? t("Ubah akun", "Edit account") : t("Tambah akun", "Add account")} tutup={sibuk ? undefined : selesai} tutupLabel={t("Batal", "Cancel")}>
        <form ref={form} method="post" className="formulir" noValidate onSubmit={kirim}>
          <Isian label={t("Nama", "Name")} autoComplete="off" maxLength={BATAS.namaStaf} value={nama} onChange={(e) => setNama(e.target.value)} galat={tampil.nama} />
          <Isian
            label={t("Nama pengguna", "Username")}
            bantuan={t("Dipakai untuk masuk. Disimpan dengan huruf kecil.", "Used to sign in. Saved in lowercase.")}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={BATAS.penggunaMaks}
            value={pengguna}
            onChange={(e) => {
              setPengguna(e.target.value);
              if (galatKirim === "pengguna_dipakai") setGalatKirim(null);
            }}
            galat={tampil.pengguna}
          />
          <Pilihan
            judul={t("Peran", "Role")}
            opsi={KODE_PERAN.map((k) => [k, PERAN[k][bahasa]] as const)}
            nilai={peran}
            pilih={setPeran}
            galat={tampil.peran}
            terkunci={terkunci}
            alasan={terkunci ? idAlasan : undefined}
          />
          {akun ? (
            <>
              <Pilihan
                judul="Status"
                opsi={[["aktif", t("Aktif", "Active")], ["mati", t("Nonaktif", "Inactive")]]}
                nilai={status}
                pilih={setStatus}
                terkunci={terkunci}
                alasan={terkunci ? idAlasan : undefined}
              />
              {terkunci && (
                <p id={idAlasan} className="alasan">
                  {t(
                    "Ini satu-satunya admin aktif, jadi peran dan statusnya tidak bisa diubah. Aktifkan admin lain lebih dulu.",
                    "This is the only active admin, so role and status are locked. Activate another admin first.",
                  )}
                </p>
              )}
              <button type="button" className="garis ikon aturSandi" aria-haspopup="dialog" disabled={sibuk} onClick={() => setBukaSandi(true)}>
                <KeyIcon size={20} weight="bold" aria-hidden />
                {t("Atur sandi baru", "Set a new password")}
              </button>
            </>
          ) : (
            <IsianSandi
              label={t("Sandi awal", "Initial password")}
              bantuan={t(`Minimal ${BATAS.sandiMin} karakter. Sampaikan langsung ke staf.`, `At least ${BATAS.sandiMin} characters. Tell the staff member in person.`)}
              autoComplete="new-password"
              galat={galatSandi}
              onChange={() => setGalatSandi(undefined)}
            />
          )}
          <div className="simpan">
            <Peringatan kode={galatUmum} />
            <button type="submit" className="utama" disabled={sibuk}>
              {sibuk ? t("Menyimpan...", "Saving...") : akun ? t("Simpan perubahan", "Save changes") : t("Tambah akun", "Add account")}
            </button>
          </div>
        </form>
      </Lembar>
      {tanya && kunci && peran && (
        <Lembar judul={t("Lepas akses admin Anda?", "Give up your admin access?")} tutup={() => setTanya(false)} tutupLabel={t("Batal", "Cancel")}>
          <p>
            {status === "mati"
              ? t("Akun Anda akan nonaktif. Anda langsung keluar dan tidak bisa masuk lagi.", "Your account will be deactivated. You are signed out and cannot sign in again.")
              : t("Anda tidak bisa membuka halaman admin lagi setelah disimpan.", "You will no longer be able to open the admin pages.")}
          </p>
          <button
            type="button"
            className="utama"
            onClick={() => {
              setTanya(false);
              simpan(new FormData(), kunci, peran);
            }}
          >
            {t("Ya, simpan", "Yes, save")}
          </button>
        </Lembar>
      )}
      {akun && bukaSandi && <LembarSandi akun={akun} tutup={() => setBukaSandi(false)} selesai={selesai} />}
    </>
  );
}

function LembarSandi({ akun, tutup, selesai }: { akun: Staf; tutup: () => void; selesai: () => void }) {
  const { t } = useBahasa();
  const [galat, setGalat] = useState<KodeGalat>();
  const [sibuk, mulai] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const diIsian = galat?.startsWith("sandi_");

  function tolak(kode: KodeGalat) {
    setGalat(kode);
    fokusGalat(form.current);
  }

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sibuk) return;
    const data = new FormData(e.currentTarget);
    setGalat(undefined);
    if (!sandiSah(data.get("sandi"))) return tolak("sandi_tidak_valid");
    mulai(async () => {
      const hasil = await aman(() => aturSandi(null, data));
      if (!hasil.ok) return tolak(hasil.galat);
      selesai();
      beriTahu({ id: `Sandi ${akun.nama} diganti.`, en: `${akun.nama}'s password changed.` });
    });
  }

  return (
    <Lembar judul={t("Atur sandi baru", "Set a new password")} tutup={sibuk ? undefined : tutup} tutupLabel={t("Batal", "Cancel")}>
      <p>{t(`Sandi lama ${akun.nama} tidak bisa dipakai lagi setelah diganti.`, `${akun.nama}'s old password stops working once you change it.`)}</p>
      <form ref={form} method="post" className="formulir" noValidate onSubmit={kirim}>
        <input type="hidden" name="id" value={akun.id} />
        <IsianSandi
          label={t("Sandi baru", "New password")}
          bantuan={t(`Minimal ${BATAS.sandiMin} karakter.`, `At least ${BATAS.sandiMin} characters.`)}
          autoComplete="new-password"
          data-fokus
          galat={diIsian ? galat : undefined}
        />
        <Peringatan kode={diIsian ? null : galat} />
        <button type="submit" className="utama" disabled={sibuk}>
          {sibuk ? t("Menyimpan...", "Saving...") : t("Simpan sandi baru", "Save new password")}
        </button>
      </form>
    </Lembar>
  );
}
