"use client";

import { useState } from "react";
import { majukanPesanan } from "@/src/app/(kitchen)/aksiDapur";
import { asal, cariPesanan, lamaMenunggu, namaItem, useSekarang } from "@/src/components/bersamaStaf";
import CariSaring, { grup } from "@/src/components/CariSaring";
import { Peringatan } from "@/src/components/Formulir";
import KepalaHalaman from "@/src/components/KepalaHalaman";
import KetersediaanMenu from "@/src/components/KetersediaanMenu";
import { beriTahu } from "@/src/components/Notifikasi";
import PitaTerputus, { useTerputus } from "@/src/components/PitaTerputus";
import TombolAksi from "@/src/components/TombolAksi";
import { useBahasa } from "@/src/lib/bahasa";
import { useDataDapur } from "@/src/lib/berkala";
import { mengandung } from "@/src/lib/format";
import { useGeser } from "@/src/lib/gerak";
import { KATEGORI } from "@/src/lib/konstanta";
import type { DataDapur, Kategori, KodeGalat, PesananStaf, StatusDapur } from "@/src/lib/tipe";

type Antre = "baru" | "dimasak" | "siap";

const KOLOM: { status: Antre; judul: [string, string]; label: [string, string] }[] = [
  { status: "baru", judul: ["Pesanan baru", "New orders"], label: ["Baru", "New"] },
  { status: "dimasak", judul: ["Sedang dimasak", "Cooking"], label: ["Dimasak", "Cooking"] },
  { status: "siap", judul: ["Siap diantar", "Ready to serve"], label: ["Siap", "Ready"] },
];

const LANJUT: Partial<Record<Antre, { ke: StatusDapur; teks: [string, string] }>> = {
  baru: { ke: "dimasak", teks: ["Mulai masak", "Start cooking"] },
  dimasak: { ke: "siap", teks: ["Tandai siap", "Mark ready"] },
};

function Tiket({ pesanan: p, sekarang, lapor }: { pesanan: PesananStaf; sekarang: number | null; lapor: (galat: KodeGalat | null) => void }) {
  const { bahasa, t } = useBahasa();
  const status = p.status as Antre;
  const lanjut = LANJUT[status];
  const label = KOLOM.find((k) => k.status === status)!.label;

  return (
    <article className="tiket">
      <header>
        <h3>{asal(t, p)}</h3>
        <span>#{p.nomor}</span>
      </header>
      <p className="pemesan">{p.atasNama}</p>
      <div className="keadaan">
        <span className="status" data-status={status === "dimasak" ? undefined : status}>{t(...label)}</span>
        {sekarang !== null && <time dateTime={p.dibuatPada}>{lamaMenunggu(t, p.dibuatPada, sekarang)}</time>}
      </div>
      <ul>
        {p.item.map((i, n) => (
          <li key={n}>
            <b>{i.jumlah}x</b>
            <span>
              {namaItem(i, bahasa)}
              {i.catatan && <small>{i.catatan}</small>}
            </span>
          </li>
        ))}
      </ul>
      {p.catatan && <p className="pesanDapur">{t("Catatan", "Note")}: {p.catatan}</p>}
      {lanjut && (
        <TombolAksi
          className="utama"
          aria-label={`${t(...lanjut.teks)} #${p.nomor}`}
          aksi={() => majukanPesanan(p.id, lanjut.ke)}
          lapor={lapor}
          berhasil={
            lanjut.ke === "siap"
              ? () => beriTahu({ id: `Pesanan #${p.nomor} siap diantar.`, en: `Order #${p.nomor} is ready to serve.` })
              : undefined
          }
          sibukTeks={t("Menyimpan...", "Saving...")}
        >
          {t(...lanjut.teks)}
        </TombolAksi>
      )}
    </article>
  );
}

export default function Dapur({ awal, admin }: { awal: DataDapur; admin: boolean }) {
  const { bahasa, t } = useBahasa();
  const { data, terputus: gagalAmbil } = useDataDapur(awal);
  const terputus = useTerputus(gagalAmbil);
  const sekarang = useSekarang();
  const [tab, setTab] = useState<"antrean" | "menu">("antrean");
  const [cari, setCari] = useState("");
  const [status, setStatus] = useState<"semua" | Antre>("semua");
  const [kategori, setKategori] = useState<"semua" | Kategori>("semua");
  const [galat, setGalat] = useState<KodeGalat | null>(null);
  useGeser(tab === "menu" ? 1 : 0, ".aplikasi.dapur .isiStaf > section:not([hidden])");

  const antrean = data.pesanan.filter((p) => p.status !== "diantar");
  const kategoriMenu = new Map(data.menu.map((m) => [m.kode, m.kategori]));
  const memuat = (p: PesananStaf, k: Kategori) => p.item.some((i) => kategoriMenu.get(i.menu_kode) === k);
  const daftar = antrean.filter(
    (p) =>
      (status === "semua" || p.status === status) &&
      (kategori === "semua" || memuat(p, kategori)) &&
      mengandung(cariPesanan(t, p), cari),
  );
  const kolom = KOLOM.filter((k) => status === "semua" || k.status === status);
  const disaring = cari.trim() !== "" || kategori !== "semua";
  const semua = ["semua", t("Semua", "All")] as const;

  return (
    <>
      <main id="isi" className="isiStaf">
        <KepalaHalaman
          judul={t("Dapur", "Kitchen")}
          admin={admin}
          tab={[
            { kode: "antrean", teks: t("Antrean", "Queue"), angka: antrean.length },
            { kode: "menu", teks: "Menu" },
          ]}
          aktif={tab}
          pilih={setTab}
        />

        <section hidden={tab !== "antrean"} aria-label={t("Antrean", "Queue")}>
          <CariSaring
            petunjuk={t("Cari meja / menu / no.", "Search table / item / no.")}
            cari={cari}
            setCari={setCari}
            daftar={[
              grup<"semua" | Antre>(
                "Status",
                [semua, ...KOLOM.map((k) => [k.status, t(...k.label), antrean.filter((p) => p.status === k.status).length] as const)],
                status,
                setStatus,
              ),
              grup<"semua" | Kategori>(
                t("Kategori", "Category"),
                [semua, ...(Object.keys(KATEGORI) as Kategori[]).map((k) => [k, KATEGORI[k][bahasa], antrean.filter((p) => memuat(p, k)).length] as const)],
                kategori,
                setKategori,
              ),
            ]}
            hasil={t(`Tampilkan ${daftar.length} pesanan`, `Show ${daftar.length} ${daftar.length === 1 ? "order" : "orders"}`)}
          />
          <Peringatan kode={galat} />
          <div className="kolom" data-satu={kolom.length === 1}>
            {kolom.map((k) => {
              const isi = daftar.filter((p) => p.status === k.status);
              return (
                <section key={k.status}>
                  <h2>{t(...k.judul)} ({isi.length})</h2>
                  {isi.length === 0 && (
                    <p className="redup">
                      {disaring
                        ? t("Tidak ada pesanan yang cocok.", "No matching orders.")
                        : t("Tidak ada pesanan.", "No orders.")}
                    </p>
                  )}
                  <div className="daftarTiket">
                    {isi.map((p) => (
                      <Tiket key={p.id} pesanan={p} sekarang={sekarang} lapor={setGalat} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </section>

        <section hidden={tab !== "menu"} aria-label="Menu">
          <KetersediaanMenu menu={data.menu} />
        </section>
      </main>
      <PitaTerputus terputus={terputus} />
    </>
  );
}
