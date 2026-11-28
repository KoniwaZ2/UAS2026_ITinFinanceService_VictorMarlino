"use client";

import { BellRingingIcon, BowlFoodIcon, LinkSimpleIcon, PlusIcon, QuestionIcon, ReceiptIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { batalkanBawaPulang, buatBawaPulang, tutupBawaPulang } from "@/src/app/(waiter)/aksiMeja";
import { labelPesanan } from "@/src/components/bersamaStaf";
import CariSaring, { grup } from "@/src/components/CariSaring";
import { Peringatan } from "@/src/components/Formulir";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import { useBahasa } from "@/src/lib/bahasa";
import { mengandung } from "@/src/lib/format";
import type { BawaPulang, DataPelayan, KodeGalat, MejaPelayan, SasaranSesi } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import { QrisPelanggan, TombolTerima } from "./BayarPelayan";
import Tautan from "./Tautan";
import { alasanTutup, teksPanggilan, teksPesanan, teksTagihan } from "./teks";

type SaringMeja = "semua" | "perhatian" | "terisi" | "kosong";
type SaringBawa = "semua" | "belum" | "sudah";
type Tanda = "panggilan" | "antar" | "tagih" | "tanya";

const TANDA = {
  panggilan: [BellRingingIcon, "Panggilan", "Calling"],
  antar: [BowlFoodIcon, "Antar", "Serve"],
  tagih: [ReceiptIcon, "Tagih", "Collect"],
  tanya: [QuestionIcon, "Tanyakan", "Check in"],
} as const;

// Satu penanda per meja, urut dari yang paling mendesak.
function penanda(m: MejaPelayan, siap: ReadonlySet<number | null>): Tanda | null {
  if (!m.sesi) return null;
  if (m.sesi.panggilan) return "panggilan";
  if (siap.has(m.no)) return "antar";
  if (m.sesi.jumlahPesanan === 0 || m.sesi.belumDiantar > 0) return null;
  return m.sesi.tagihan > 0 ? "tagih" : "tanya";
}

const lolosBawa: Record<SaringBawa, (b: BawaPulang) => boolean> = {
  semua: () => true,
  belum: (b) => b.jumlahPesanan === 0,
  sudah: (b) => b.jumlahPesanan > 0,
};

const bisaDitutup = (b: BawaPulang) => b.jumlahPesanan > 0 && b.belumDiantar === 0 && b.tagihan === 0 && b.qrisMenunggu === null;

type Props = {
  data: DataPelayan;
  bukaMeja: (no: number) => void;
  terima: (sasaran: SasaranSesi) => void;
  // Hanya diisi untuk admin.
  tutupPaksa?: (sasaran: SasaranSesi) => void;
};

export default function TabMeja({ data, bukaMeja, terima, tutupPaksa }: Props) {
  const { t } = useBahasa();
  const [cari, setCari] = useState("");
  const [saringMeja, setSaringMeja] = useState<SaringMeja>("semua");
  const [saringBawa, setSaringBawa] = useState<SaringBawa>("semua");
  const [tautan, setTautan] = useState<string | null>(null);
  const [galatQris, setGalatQris] = useState<KodeGalat | null>(null);
  const [akhir, setAkhir] = useState<{ kodeQr: string; kodeAmbil: string; jenis: "batal" | "tutup" } | null>(null);
  const buat = useAksi();
  const selesaikan = useAksi();

  const siap = new Set(data.pesanan.filter((p) => p.status === "siap").map((p) => p.meja));
  const lolosMeja: Record<SaringMeja, (m: MejaPelayan) => boolean> = {
    semua: () => true,
    perhatian: (m) => penanda(m, siap) !== null,
    terisi: (m) => m.sesi !== null,
    kosong: (m) => m.sesi === null,
  };

  const namaMeja = (no: number) => t(`Meja ${no}`, `Table ${no}`);
  const meja = data.meja.filter((m) => lolosMeja[saringMeja](m) && mengandung([namaMeja(m.no), ...(m.sesi?.tamu ?? [])], cari));
  const bawa = data.bawaPulang.filter((b) => lolosBawa[saringBawa](b) && mengandung([b.kodeAmbil, b.nama ?? ""], cari));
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

  function minta(b: BawaPulang, jenis: "batal" | "tutup") {
    selesaikan.setGalat(null);
    setAkhir({ kodeQr: b.kodeQr, kodeAmbil: b.kodeAmbil, jenis });
  }

  function jalankanAkhir({ kodeQr, kodeAmbil, jenis }: NonNullable<typeof akhir>) {
    selesaikan.jalankan(
      () => (jenis === "batal" ? batalkanBawaPulang(kodeQr) : tutupBawaPulang(kodeQr)),
      () => {
        setAkhir(null);
        beriTahu(
          jenis === "batal"
            ? { id: `${kodeAmbil} dibatalkan.`, en: `${kodeAmbil} cancelled.` }
            : { id: `${kodeAmbil} ditutup.`, en: `${kodeAmbil} closed.` },
        );
      },
    );
  }

  return (
    <>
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
              const tanda = penanda(m, siap);
              const [Ikon, teksId, teksEn] = tanda ? TANDA[tanda] : [null, "", ""];
              return (
                <li key={m.no}>
                  <button type="button" aria-haspopup="dialog" data-aktif={m.sesi !== null} data-perhatian={tanda !== null} onClick={() => bukaMeja(m.no)}>
                    <strong><span className="sr-only">{t("Meja", "Table")} </span>{m.no}</strong>
                    <span>{m.sesi ? t(`Terisi ${m.sesi.tamu.length}/${m.sesi.pax}`, `In use ${m.sesi.tamu.length}/${m.sesi.pax}`) : t("Kosong", "Empty")}</span>
                    {m.sesi && (
                      <span className="titik" aria-hidden>
                        {Array.from({ length: m.sesi.pax }, (_, i) => <i key={i} data-isi={i < m.sesi!.tamu.length} />)}
                      </span>
                    )}
                    {Ikon && (
                      <em>
                        <Ikon size={18} weight="bold" aria-hidden />
                        {t(teksId, teksEn)}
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
          <Peringatan kode={galatQris} />
          {bawa.length === 0 && (
            <p className="redup">
              {data.bawaPulang.length
                ? t("Tidak ada take away yang cocok. Ubah pencarian atau hapus filter.", "No take away orders match. Change the search or clear the filters.")
                : t("Belum ada take away terbuka. Buat QR saat ada pelanggan.", "No open take away orders. Create a QR code when a customer arrives.")}
            </p>
          )}
          <ul className="daftarBawa">
            {bawa.map((b) => {
              const pesanan = data.pesanan.filter((p) => p.kodeAmbil === b.kodeAmbil);
              return (
                <li key={b.kodeQr}>
                  <header>
                    <h3>{b.kodeAmbil}</h3>
                    <span>{b.nama ?? t("Belum ada nama", "No name yet")}</span>
                  </header>
                  {pesanan.map((p) => {
                    const label = labelPesanan(p);
                    return (
                      <span key={p.id} className="status" data-status={label.gaya}>{t(label.id, label.en)}</span>
                    );
                  })}
                  <p>{b.jumlahPesanan ? `${teksPesanan(t, b.jumlahPesanan)}. ${teksTagihan(t, b.tagihan)}.` : t("Belum memesan.", "Not ordered yet.")}</p>
                  {b.panggilan === "bill" && b.tagihan > 0 && (
                    <span className="status" data-status="baru">{teksPanggilan(t, b.panggilan, b.caraBayar)}</span>
                  )}
                  {b.qrisMenunggu !== null && (
                    <QrisPelanggan jumlah={b.qrisMenunggu} sasaran={{ kodeQr: b.kodeQr }} label={`Take away ${b.kodeAmbil}`} lapor={setGalatQris} />
                  )}
                  {b.tagihan > 0 && <TombolTerima label={`Take away ${b.kodeAmbil}`} terima={() => terima({ kodeQr: b.kodeQr })} />}
                  <div className="aksiLembar">
                    <button type="button" className="garis ikon" aria-haspopup="dialog" aria-label={t(`Tautan ${b.kodeAmbil}`, `Link for ${b.kodeAmbil}`)} onClick={() => setTautan(b.kodeQr)}>
                      <LinkSimpleIcon size={18} weight="bold" aria-hidden />
                      {t("Tautan", "Link")}
                    </button>
                    {b.jumlahPesanan === 0 ? (
                      <button type="button" className="garis" aria-haspopup="dialog" aria-label={t(`Batalkan ${b.kodeAmbil}`, `Cancel ${b.kodeAmbil}`)} onClick={() => minta(b, "batal")}>
                        {t("Batalkan", "Cancel")}
                      </button>
                    ) : (
                      <button type="button" className={bisaDitutup(b) ? "utama" : "garis"} aria-haspopup="dialog" aria-label={t(`Tutup ${b.kodeAmbil}`, `Close ${b.kodeAmbil}`)} disabled={!bisaDitutup(b)} onClick={() => minta(b, "tutup")}>
                        {t("Tutup", "Close")}
                      </button>
                    )}
                  </div>
                  {b.jumlahPesanan > 0 && !bisaDitutup(b) && (
                    <p className="redup">{t("Belum bisa ditutup", "Cannot close yet")}: {alasanTutup(t, b).join(", ")}.</p>
                  )}
                  {tutupPaksa && (
                    <button type="button" className="garis" aria-haspopup="dialog" aria-label={t(`Tutup paksa ${b.kodeAmbil}`, `Force close ${b.kodeAmbil}`)} onClick={() => tutupPaksa({ kodeQr: b.kodeQr })}>
                      {t("Tutup paksa", "Force close")}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {tautan && (
        <Lembar judul={bawaTautan ? `Take away ${bawaTautan.kodeAmbil}` : "Take away"} tutup={() => setTautan(null)}>
          <p>{t("Berikan tautan ini ke pelanggan. Satu QR untuk satu pesanan.", "Give this link to the customer. Each QR code holds one order.")}</p>
          <Tautan jalan={`/bawa-pulang/${tautan}`} />
        </Lembar>
      )}

      {akhir && (
        <Lembar
          judul={akhir.jenis === "batal" ? t(`Batalkan ${akhir.kodeAmbil}?`, `Cancel ${akhir.kodeAmbil}?`) : t(`Tutup ${akhir.kodeAmbil}?`, `Close ${akhir.kodeAmbil}?`)}
          tutup={selesaikan.sibuk ? undefined : () => setAkhir(null)}
          tutupLabel={t("Kembali", "Back")}
        >
          <p>
            {akhir.jenis === "batal"
              ? t("Tautan ini tidak bisa dipakai lagi.", "The link will stop working.")
              : t("Pesanan sudah lunas dan diantar. Tautannya tidak bisa dipakai lagi.", "The order is paid and served. Its link will stop working.")}
          </p>
          <Peringatan kode={selesaikan.galat} />
          <button type="button" className="utama" disabled={selesaikan.sibuk} onClick={() => jalankanAkhir(akhir)}>
            {selesaikan.sibuk
              ? t("Menyimpan...", "Saving...")
              : akhir.jenis === "batal"
                ? t("Ya, batalkan", "Yes, cancel it")
                : t("Ya, tutup", "Yes, close it")}
          </button>
        </Lembar>
      )}
    </>
  );
}
