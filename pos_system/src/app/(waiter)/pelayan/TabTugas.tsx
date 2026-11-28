"use client";

import { CaretRightIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { tidakCocok } from "@/src/app/(admin)/admin/tidakCocok";
import { tandaiDiantar, tanganiPanggilan } from "@/src/app/(waiter)/aksiMeja";
import { asal, belumDibayar, cariPesanan, isiPesanan, labelPesanan } from "@/src/components/bersamaStaf";
import CariSaring, { grup } from "@/src/components/CariSaring";
import { beriTahu } from "@/src/components/Notifikasi";
import TombolAksi from "@/src/components/TombolAksi";
import { useBahasa } from "@/src/lib/bahasa";
import { mengandung, rupiah } from "@/src/lib/format";
import type { DataPelayan, KodeGalat, PesananStaf, SasaranSesi, TugasPelayan } from "@/src/lib/tipe";
import { QrisPelanggan, TombolTerima } from "./BayarPelayan";
import { pesanDiantar, teksCaraBayar, teksPanggilan } from "./teks";

type Jenis = "semua" | TugasPelayan["jenis"];
type Asal = "semua" | "meja" | "bawa";
type Status = "semua" | "baru" | "bayar" | "dimasak";

const mejaTugas = (x: TugasPelayan) => (x.jenis === "antar" ? x.pesanan.meja : x.meja);

const cocokAsal = (saring: Asal, meja: number | null) => saring === "semua" || (saring === "bawa") === (meja === null);

const statusDapur = (p: PesananStaf): Status => (belumDibayar(p) ? "bayar" : p.status === "dimasak" ? "dimasak" : "baru");

type Props = {
  data: DataPelayan;
  tugas: TugasPelayan[];
  lapor: (galat: KodeGalat | null) => void;
  bukaMeja: (no: number) => void;
  bukaPesanan: (id: string) => void;
  terima: (sasaran: SasaranSesi) => void;
};

function Kartu({ tugas: x, data, lapor, bukaMeja, terima }: { tugas: TugasPelayan } & Pick<Props, "data" | "lapor" | "bukaMeja" | "terima">) {
  const { bahasa, t } = useBahasa();
  const no = mejaTugas(x);
  const sesi = data.meja.find((m) => m.no === no)?.sesi;
  const orang = sesi ? t(`${sesi.pax} orang`, `${sesi.pax} ${sesi.pax === 1 ? "person" : "people"}`) : "";

  if (x.jenis === "antar") {
    const p = x.pesanan;
    return (
      <li>
        <header>
          <h2>{asal(t, p)}</h2>
          <span className="status" data-status="siap">{t("Siap diantar", "Ready to serve")}</span>
        </header>
        <p>#{p.nomor}, {p.atasNama}: {isiPesanan(p, bahasa)}</p>
        {p.catatan && <p className="pesanDapur">{t("Catatan", "Note")}: {p.catatan}</p>}
        <TombolAksi
          className="utama"
          aria-label={t(`Tandai diantar pesanan #${p.nomor}`, `Mark order #${p.nomor} served`)}
          aksi={() => tandaiDiantar(p.id)}
          lapor={lapor}
          berhasil={({ ditutup }) => beriTahu(pesanDiantar(p, ditutup))}
          sibukTeks={t("Menyimpan...", "Saving...")}
        >
          {t("Tandai diantar", "Mark served")}
        </TombolAksi>
      </li>
    );
  }

  if (x.jenis === "kasir") {
    const label = `Take away ${x.kodeAmbil}`;
    const qris = data.bawaPulang.find((b) => b.kodeQr === x.kodeQr)?.qrisMenunggu ?? null;
    return (
      <li>
        <header>
          <h2>Take away {x.kodeAmbil}</h2>
          <span className="status" data-status="baru">{teksPanggilan(t, "bill", x.caraBayar)}</span>
        </header>
        {x.nama && <p>{x.nama}</p>}
        <p>
          {teksCaraBayar(t, x.caraBayar)}
          <br />
          {t("Belum dibayar", "Unpaid")} <strong>{rupiah(x.tagihan)}</strong>
        </p>
        {qris !== null && <QrisPelanggan jumlah={qris} sasaran={{ kodeQr: x.kodeQr }} label={label} lapor={lapor} />}
        <TombolTerima label={label} terima={() => terima({ kodeQr: x.kodeQr })} />
      </li>
    );
  }

  const judul = t(`Meja ${x.meja}`, `Table ${x.meja}`);

  const qris = sesi?.qrisMenunggu ?? null;
  const qrisMeja = qris !== null && x.meja !== null && <QrisPelanggan jumlah={qris} sasaran={{ meja: x.meja }} label={judul} lapor={lapor} />;

  if (x.jenis === "panggilan") {
    const harusBayar = x.panggilan === "bill" && Boolean(sesi && sesi.tagihan > 0);
    return (
      <li>
        <header>
          <h2>{judul}</h2>
          <span className="status" data-status="baru">{teksPanggilan(t, x.panggilan, x.caraBayar)}</span>
        </header>
        <p>{orang}{sesi && sesi.tamu.length > 0 && `: ${sesi.tamu.join(", ")}`}</p>
        {x.panggilan === "bill" && (
          <p>
            {teksCaraBayar(t, x.caraBayar)}
            {sesi && sesi.tagihan > 0 && (
              <>
                <br />
                {t("Belum dibayar", "Unpaid")} <strong>{rupiah(sesi.tagihan)}</strong>
              </>
            )}
          </p>
        )}
        {qrisMeja}
        {harusBayar ? (
          <TombolTerima label={judul} terima={() => terima({ meja: x.meja })} />
        ) : (
          <TombolAksi
            className="utama"
            aria-label={t(`Sudah ditangani, meja ${x.meja}`, `Handled, table ${x.meja}`)}
            aksi={() => tanganiPanggilan(x.meja, x.panggilan, x.caraBayar)}
            lapor={lapor}
            berhasil={() => beriTahu({ id: `Panggilan meja ${x.meja} ditangani.`, en: `Table ${x.meja} call handled.` })}
            sibukTeks={t("Menyimpan...", "Saving...")}
          >
            {t("Sudah ditangani", "Handled")}
          </TombolAksi>
        )}
      </li>
    );
  }

  return (
    <li>
      <header>
        <h2>{judul}</h2>
        <span className="status" data-status="baru">{t("Tagihan", "Bill")}</span>
      </header>
      <p>
        {orang && `${orang}, `}
        {t("belum dibayar", "unpaid")} <strong>{rupiah(x.tagihan)}</strong>
      </p>
      <p>{t("Semua sudah diantar. Tanyakan bayar atau pesan lagi.", "All served. Ask: pay now or order more?")}</p>
      {qrisMeja}
      <TombolTerima label={judul} terima={() => terima({ meja: x.meja })} />
      <button
        type="button"
        className="garis"
        aria-haspopup="dialog"
        aria-label={t(`Lihat meja ${x.meja}`, `View table ${x.meja}`)}
        onClick={() => bukaMeja(x.meja)}
      >
        {t("Lihat meja", "View table")}
      </button>
    </li>
  );
}

const kunci = (x: TugasPelayan) =>
  x.jenis === "antar" ? `antar-${x.pesanan.id}` : x.jenis === "kasir" ? `kasir-${x.kodeQr}` : x.jenis === "panggilan" ? `panggil-${x.meja}-${x.panggilan}-${x.caraBayar}` : `tanya-${x.meja}`;

export default function TabTugas({ data, tugas, lapor, bukaMeja, bukaPesanan, terima }: Props) {
  const { bahasa, t } = useBahasa();
  const [cari, setCari] = useState("");
  const [jenis, setJenis] = useState<Jenis>("semua");
  const [dari, setDari] = useState<Asal>("semua");
  const [status, setStatus] = useState<Status>("semua");

  const cariTugas = (x: TugasPelayan) => {
    if (x.jenis === "antar") return cariPesanan(t, x.pesanan);
    if (x.jenis === "kasir") return ["Take away", x.kodeAmbil, x.nama ?? ""];
    return [
      t(`Meja ${x.meja}`, `Table ${x.meja}`),
      ...(data.meja.find((m) => m.no === x.meja)?.sesi?.tamu ?? []),
      ...data.pesanan.filter((p) => p.meja === x.meja).flatMap((p) => cariPesanan(t, p)),
    ];
  };
  const daftar = tugas.filter((x) => (jenis === "semua" || x.jenis === jenis) && cocokAsal(dari, mejaTugas(x)) && mengandung(cariTugas(x), cari));

  const dapur = data.pesanan.filter((p) => p.status === "baru" || p.status === "dimasak");
  const pesanan = dapur.filter(
    (p) => (status === "semua" || statusDapur(p) === status) && cocokAsal(dari, p.meja) && mengandung(cariPesanan(t, p), cari),
  );

  const semua = ["semua", t("Semua", "All")] as const;
  const hitungJenis = (j: Jenis) => tugas.filter((x) => x.jenis === j).length;
  const hitungStatus = (s: Status) => dapur.filter((p) => statusDapur(p) === s).length;

  return (
    <>
      <CariSaring
        petunjuk={t("Cari nama / menu / no.", "Search name / item / no.")}
        cari={cari}
        setCari={setCari}
        daftar={[
          grup<Jenis>(
            t("Jenis tugas", "Task type"),
            [
              semua,
              ["panggilan", t("Panggilan", "Calls"), hitungJenis("panggilan")],
              ["kasir", t("Bayar di kasir", "Pay at cashier"), hitungJenis("kasir")],
              ["antar", t("Antar pesanan", "Deliveries"), hitungJenis("antar")],
              ["tanya", t("Tanya bayar atau pesan lagi", "Ask to pay or order"), hitungJenis("tanya")],
            ],
            jenis,
            setJenis,
          ),
          grup<Asal>(
            t("Jenis pesanan", "Order type"),
            [
              semua,
              ["meja", t("Makan di sini", "Dine in"), tugas.filter((x) => mejaTugas(x) !== null).length],
              ["bawa", "Take away", tugas.filter((x) => mejaTugas(x) === null).length],
            ],
            dari,
            setDari,
          ),
          grup<Status>(
            t("Status pesanan", "Order status"),
            [
              semua,
              ["baru", t("Baru", "New"), hitungStatus("baru")],
              ["bayar", t("Menunggu pembayaran", "Awaiting payment"), hitungStatus("bayar")],
              ["dimasak", t("Dimasak", "Cooking"), hitungStatus("dimasak")],
            ],
            status,
            setStatus,
          ),
        ]}
        hasil={t(
          `Tampilkan ${daftar.length} tugas, ${pesanan.length} pesanan`,
          `Show ${daftar.length} ${daftar.length === 1 ? "task" : "tasks"}, ${pesanan.length} ${pesanan.length === 1 ? "order" : "orders"}`,
        )}
      />

      {daftar.length === 0 ? (
        <p className="redup kosongTugas">
          {tugas.length
            ? tidakCocok(t, cari, jenis !== "semua" || dari !== "semua", { id: "tugas", en: "tasks" })
            : t(
                "Tidak ada tugas sekarang. Panggilan meja, pesanan siap, dan meja yang perlu ditanya akan muncul di sini.",
                "Nothing to do right now. Table calls, ready orders and tables to check on show up here.",
              )}
        </p>
      ) : (
        <ul className="tugas">
          {daftar.map((x) => (
            <Kartu key={kunci(x)} tugas={x} data={data} lapor={lapor} bukaMeja={bukaMeja} terima={terima} />
          ))}
        </ul>
      )}

      <h2>{t("Pesanan", "Orders")} ({pesanan.length})</h2>
      {pesanan.length === 0 ? (
        <p className="redup">
          {dapur.length
            ? tidakCocok(t, cari, status !== "semua" || dari !== "semua", { id: "pesanan", en: "orders" })
            : t("Tidak ada pesanan yang menunggu dapur.", "No orders waiting on the kitchen.")}
        </p>
      ) : (
        <ul className="barisPesanan">
          {pesanan.map((p) => {
            const label = labelPesanan(p);
            return (
              <li key={p.id}>
                <button type="button" aria-haspopup="dialog" onClick={() => bukaPesanan(p.id)}>
                  <span className="utamaBaris">
                    <span>{asal(t, p)}, #{p.nomor}, {p.atasNama}</span>
                    <small>{isiPesanan(p, bahasa)}</small>
                  </span>
                  <span className="status" data-status={label.gaya}>{t(label.id, label.en)}</span>
                  <CaretRightIcon size={18} weight="bold" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
