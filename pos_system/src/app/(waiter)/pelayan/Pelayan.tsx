"use client";

import { BellRingingIcon, LinkSimpleIcon, PlusIcon, ReceiptIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { batalkanBawaPulang, buatBawaPulang } from "@/src/app/(waiter)/aksiMeja";
import CariSaring, { grup } from "@/src/components/CariSaring";
import { Peringatan } from "@/src/components/Formulir";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import PitaTerputus, { useTerputus } from "@/src/components/PitaTerputus";
import { useBahasa } from "@/src/lib/bahasa";
import { useDataPelayan } from "@/src/lib/berkala";
import { mengandung } from "@/src/lib/format";
import type { BawaPulang, DataPelayan, MejaPelayan } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import LembarMeja from "./LembarMeja";
import Tautan from "./Tautan";
import { teksPesanan, teksTagihan } from "./teks";

type SaringMeja = "semua" | "perhatian" | "terisi" | "kosong";
type SaringBawa = "semua" | "belum" | "sudah";

function perhatian(m: MejaPelayan) {
  if (!m.sesi) return null;
  if (m.sesi.panggilan) return "panggilan";
  return m.sesi.tagihan > 0 && m.sesi.belumDiantar === 0 ? "tagih" : null;
}

const lolosMeja: Record<SaringMeja, (m: MejaPelayan) => boolean> = {
  semua: () => true,
  perhatian: (m) => perhatian(m) !== null,
  terisi: (m) => m.sesi !== null,
  kosong: (m) => m.sesi === null,
};

const lolosBawa: Record<SaringBawa, (b: BawaPulang) => boolean> = {
  semua: () => true,
  belum: (b) => b.jumlahPesanan === 0,
  sudah: (b) => b.jumlahPesanan > 0,
};

export default function Pelayan({ awal }: { awal: DataPelayan }) {
  const { t } = useBahasa();
  const { data, terputus: gagalAmbil } = useDataPelayan(awal);
  const terputus = useTerputus(gagalAmbil);
  const [cari, setCari] = useState("");
  const [saringMeja, setSaringMeja] = useState<SaringMeja>("semua");
  const [saringBawa, setSaringBawa] = useState<SaringBawa>("semua");
  const [dipilih, setDipilih] = useState<number | null>(null);
  const [tautan, setTautan] = useState<string | null>(null);
  const [batal, setBatal] = useState<BawaPulang | null>(null);
  const buat = useAksi();
  const hapus = useAksi();

  const namaMeja = (no: number) => t(`Meja ${no}`, `Table ${no}`);
  const meja = data.meja.filter((m) => lolosMeja[saringMeja](m) && mengandung([namaMeja(m.no), ...(m.sesi?.tamu ?? [])], cari));
  const bawa = data.bawaPulang.filter((b) => lolosBawa[saringBawa](b) && mengandung([b.kodeAmbil, b.nama ?? ""], cari));
  const mejaDipilih = data.meja.find((m) => m.no === dipilih);
  const bawaTautan = data.bawaPulang.find((b) => b.kodeQr === tautan);

  const hitungMeja = (k: SaringMeja) => data.meja.filter(lolosMeja[k]).length;
  const hitungBawa = (k: SaringBawa) => data.bawaPulang.filter(lolosBawa[k]).length;

  function buatQr() {
    let kode = "";
    buat.jalankan(
      async () => {
        const hasil = await buatBawaPulang();
        if (hasil.ok) kode = hasil.kode;
        return hasil;
      },
      () => setTautan(kode),
    );
  }

  const batalkan = (b: BawaPulang) =>
    hapus.jalankan(
      () => batalkanBawaPulang(b.kodeQr),
      () => {
        setBatal(null);
        beriTahu({ id: `${b.kodeAmbil} dibatalkan.`, en: `${b.kodeAmbil} cancelled.` });
      },
    );

  return (
    <>
      <main id="isi" className="isiPelayan">
        <h1>{t("Pelayan", "Waiter")}</h1>
        <CariSaring
          petunjuk={t("Cari meja / nama / kode", "Search table / name / code")}
          cari={cari}
          setCari={setCari}
          daftar={[
            grup<SaringMeja>(
              t("Tampilkan meja", "Show tables"),
              [
                ["semua", t("Semua meja", "All tables")],
                ["perhatian", t("Perlu perhatian", "Needs attention"), hitungMeja("perhatian")],
                ["terisi", t("Terisi", "In use"), hitungMeja("terisi")],
                ["kosong", t("Kosong", "Empty"), hitungMeja("kosong")],
              ],
              saringMeja,
              setSaringMeja,
            ),
            grup<SaringBawa>(
              "Take away",
              [
                ["semua", t("Semua", "All")],
                ["belum", t("Belum memesan", "Not ordered yet"), hitungBawa("belum")],
                ["sudah", t("Sudah memesan", "Ordered"), hitungBawa("sudah")],
              ],
              saringBawa,
              setSaringBawa,
            ),
          ]}
          hasil={t(`Tampilkan ${meja.length} meja, ${bawa.length} take away`, `Show ${meja.length} ${meja.length === 1 ? "table" : "tables"}, ${bawa.length} take away`)}
        />

        <div className="belahPelayan">
          <section aria-labelledby="judulMeja">
            <h2 id="judulMeja">{t("Meja", "Tables")}</h2>
            {meja.length === 0 && (
              <p className="redup">
                {data.meja.length
                  ? t("Tidak ada meja yang cocok. Ubah pencarian atau hapus filter.", "No tables match. Change the search or clear the filters.")
                  : t("Belum ada meja terdaftar.", "No tables are registered yet.")}
              </p>
            )}
            <ul className="denah">
              {meja.map((m) => {
                const tanda = perhatian(m);
                return (
                  <li key={m.no}>
                    <button type="button" aria-haspopup="dialog" data-aktif={m.sesi !== null} data-perhatian={tanda !== null} onClick={() => setDipilih(m.no)}>
                      <strong><span className="sr-only">{t("Meja", "Table")} </span>{m.no}</strong>
                      <span>{m.sesi ? t(`Terisi ${m.sesi.tamu.length}/${m.sesi.pax}`, `In use ${m.sesi.tamu.length}/${m.sesi.pax}`) : t("Kosong", "Empty")}</span>
                      {m.sesi && (
                        <span className="titik" aria-hidden>
                          {Array.from({ length: m.sesi.pax }, (_, i) => <i key={i} data-isi={i < m.sesi!.tamu.length} />)}
                        </span>
                      )}
                      {tanda && (
                        <em>
                          {tanda === "panggilan" ? <BellRingingIcon size={18} weight="bold" aria-hidden /> : <ReceiptIcon size={18} weight="bold" aria-hidden />}
                          {tanda === "panggilan" ? t("Panggilan", "Calling") : t("Tagih", "Collect")}
                        </em>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="judulBawa">
            <h2 id="judulBawa">Take away ({bawa.length})</h2>
            <button type="button" className="utama ikon buatQr" disabled={buat.sibuk} onClick={buatQr}>
              <PlusIcon size={18} weight="bold" aria-hidden />
              {buat.sibuk ? t("Membuat...", "Creating...") : t("Buat QR take away", "New take away QR")}
            </button>
            <Peringatan kode={buat.galat} />
            {bawa.length === 0 && (
              <p className="redup">
                {data.bawaPulang.length
                  ? t("Tidak ada take away yang cocok. Ubah pencarian atau hapus filter.", "No take away orders match. Change the search or clear the filters.")
                  : t("Belum ada take away terbuka. Buat QR saat ada pelanggan.", "No open take away orders. Create a QR code when a customer arrives.")}
              </p>
            )}
            <ul className="daftarBawa">
              {bawa.map((b) => (
                <li key={b.kodeQr}>
                  <header>
                    <h3>{b.kodeAmbil}</h3>
                    <span>{b.nama ?? t("Belum ada nama", "No name yet")}</span>
                  </header>
                  <p>{b.jumlahPesanan ? `${teksPesanan(t, b.jumlahPesanan)}. ${teksTagihan(t, b.tagihan)}.` : t("Belum memesan.", "Not ordered yet.")}</p>
                  <div className="aksiLembar">
                    <button type="button" className="garis ikon" aria-haspopup="dialog" aria-label={t(`Tautan ${b.kodeAmbil}`, `Link for ${b.kodeAmbil}`)} onClick={() => setTautan(b.kodeQr)}>
                      <LinkSimpleIcon size={18} weight="bold" aria-hidden />
                      {t("Tautan", "Link")}
                    </button>
                    <button
                      type="button"
                      className="garis"
                      aria-haspopup="dialog"
                      aria-label={t(`Batalkan ${b.kodeAmbil}`, `Cancel ${b.kodeAmbil}`)}
                      disabled={b.jumlahPesanan > 0}
                      onClick={() => {
                        hapus.setGalat(null);
                        setBatal(b);
                      }}
                    >
                      {t("Batalkan", "Cancel")}
                    </button>
                  </div>
                  {b.jumlahPesanan > 0 && <p className="redup">{t("Sudah ada pesanan, tidak bisa dibatalkan.", "Has an order, so it cannot be cancelled.")}</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <PitaTerputus terputus={terputus} />

      {mejaDipilih && <LembarMeja key={mejaDipilih.no} meja={mejaDipilih} tutup={() => setDipilih(null)} />}

      {tautan && (
        <Lembar judul={bawaTautan ? `Take away ${bawaTautan.kodeAmbil}` : "Take away"} tutup={() => setTautan(null)}>
          <p>{t("Berikan tautan ini ke pelanggan. Satu QR untuk satu pesanan.", "Give this link to the customer. Each QR code holds one order.")}</p>
          <Tautan jalan={`/bawa-pulang/${tautan}`} />
        </Lembar>
      )}

      {batal && (
        <Lembar judul={t(`Batalkan ${batal.kodeAmbil}?`, `Cancel ${batal.kodeAmbil}?`)} tutup={hapus.sibuk ? undefined : () => setBatal(null)} tutupLabel={t("Kembali", "Back")}>
          <p>{t("Tautan ini tidak bisa dipakai lagi.", "The link will stop working.")}</p>
          <Peringatan kode={hapus.galat} />
          <button type="button" className="utama" disabled={hapus.sibuk} onClick={() => batalkan(batal)}>
            {hapus.sibuk ? t("Membatalkan...", "Cancelling...") : t("Ya, batalkan", "Yes, cancel it")}
          </button>
        </Lembar>
      )}
    </>
  );
}
