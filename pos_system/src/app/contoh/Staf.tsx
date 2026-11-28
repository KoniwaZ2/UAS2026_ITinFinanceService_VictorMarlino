"use client";

import { BellRingingIcon, BowlFoodIcon, CaretRightIcon, ChartBarIcon, ForkKnifeIcon, FunnelSimpleIcon, ImageIcon, MagnifyingGlassIcon, MinusIcon, PlusIcon, QuestionIcon, ReceiptIcon, TrashIcon, UsersIcon, WarningCircleIcon, XIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { type Akun, type Bahasa, type Kategori, type Meja, type Menu, type Peran, type Pesanan, type StatusPesanan, type T, KATEGORI, LAPORAN, MAKS_PAX, MENU_AWAL, PERAN_AKUN, SUB, TERLARIS, rupiah, total } from "./data";
import Lembar from "./Lembar";
import Filter, { type Saring, SEMUA, lolos } from "./Filter";
import type { Toko } from "./toko";

type Props = { t: T; bahasa: Bahasa; toko: Toko };

const asal = (t: T, meja: number | null, nama: string) =>
  meja === null ? t(`Bawa pulang, ${nama}`, `Take away, ${nama}`) : t(`Meja ${meja}`, `Table ${meja}`);

function KotakCari({ petunjuk, cari, setCari }: { petunjuk: string; cari: string; setCari: (nilai: string) => void }) {
  return (
    <label className="kotakCari">
      <MagnifyingGlassIcon size={20} weight="bold" aria-hidden />
      <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder={petunjuk} aria-label={petunjuk} />
    </label>
  );
}

function grupKategori(t: T, bahasa: Bahasa, menu: Menu[], saring: Saring, setSaring: React.Dispatch<React.SetStateAction<Saring>>) {
  const subs = saring.kategori === "semua" ? undefined : SUB[saring.kategori];
  const induk = subs?.find((x) => x.kode === saring.sub);
  const jumlah = (s: Saring) => menu.filter((m) => lolos(m, s)).length;
  const semua = ["semua", t("Semua", "All")] as const;
  const pilihan: Grup[] = [
    grup(
      t("Kategori", "Category"),
      [semua, ...(Object.keys(KATEGORI) as Kategori[]).map((k) => [k, KATEGORI[k][bahasa], jumlah({ kategori: k })] as const)],
      saring.kategori,
      (kategori) => setSaring({ kategori: kategori as Kategori | "semua" }),
    ),
  ];
  if (subs) {
    pilihan.push(grup(
      t("Sub kategori", "Subcategory"),
      [semua, ...subs.map((x) => [x.kode, x.nama[bahasa], jumlah({ kategori: saring.kategori, sub: x.kode })] as const)],
      saring.sub ?? "semua",
      (sub) => setSaring((s) => ({ kategori: s.kategori, sub: sub === "semua" ? undefined : sub })),
    ));
  }
  if (induk?.anak) {
    pilihan.push(grup(
      induk.nama[bahasa],
      [semua, ...induk.anak.map((x) => [x.kode, x.nama[bahasa], jumlah({ ...saring, jenis: x.kode })] as const)],
      saring.jenis ?? "semua",
      (jenis) => setSaring((s) => ({ ...s, jenis: jenis === "semua" ? undefined : jenis })),
    ));
  }
  return pilihan;
}

// Pelayan memakai tombol Filter dan lembar; dapur memakai filter bertingkat.
function Ketersediaan({ t, bahasa, toko, pelayan }: Props & { pelayan?: boolean }) {
  const [saring, setSaring] = useState<Saring>(SEMUA);
  const [cari, setCari] = useState("");
  const daftar = toko.menu.filter((m) => lolos(m, saring) && mengandung([m.nama[bahasa]], cari));
  const habis = toko.menu.filter((m) => toko.habis.includes(m.kode)).length;
  const petunjuk = t("Cari nama menu", "Search item name");
  const pilihan = grupKategori(t, bahasa, toko.menu, saring, setSaring);

  return (
    <>
      {pelayan ? (
        <>
          <CariSaring t={t} petunjuk={petunjuk} cari={cari} setCari={setCari} daftar={pilihan} hasil={t(`Tampilkan ${daftar.length} menu`, `Show ${daftar.length} ${daftar.length === 1 ? "item" : "items"}`)} />
          <p className="redup ringkasMenu" role="status">
            {t("Centang berarti tersedia.", "Ticked means available.")}{" "}
            {habis ? t(`${habis} menu habis.`, `${habis} sold out.`) : t("Semua menu tersedia.", "Everything is available.")}
          </p>
        </>
      ) : (
        <>
          <h2>{t("Ketersediaan menu", "Menu availability")}</h2>
          <div className="cariSaring">
            <div className="barisCari"><KotakCari petunjuk={petunjuk} cari={cari} setCari={setCari} /></div>
          </div>
          <Filter t={t} bahasa={bahasa} nilai={saring} pilih={setSaring} />
        </>
      )}
      {daftar.length === 0 && (
        <p className="redup">
          {cari.trim()
            ? t(`Tidak ada menu yang cocok dengan "${cari.trim()}". Ubah pencarian atau hapus filter.`, `No items match "${cari.trim()}". Change the search or remove the filter.`)
            : t("Belum ada menu di kategori ini.", "Nothing in this category yet.")}
        </p>
      )}
      <ul className="sakelar">
        {daftar.map((m) => (
          <li key={m.kode}>
            <label>
              <input type="checkbox" checked={!toko.habis.includes(m.kode)} onChange={() => toko.gantiHabis(m.kode)} />
              {m.nama[bahasa]}
              {toko.habis.includes(m.kode) ? <small className="status">{t("Habis", "Sold out")}</small> : !pelayan && <small>{t("Tersedia", "Available")}</small>}
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

type Jenis = "semua" | "meja" | "bawa";

type Opsi = readonly [kode: string, teks: string, jumlah?: number];
type Grup = { label: string; opsi: readonly Opsi[]; aktif: string; pilih: (kode: string) => void };

// Opsi berkode "semua" berarti filter tidak aktif.
const grup = <K extends string>(label: string, opsi: readonly (readonly [K, string, number?])[], aktif: K, pilih: (kode: K) => void): Grup => ({
  label,
  opsi,
  aktif,
  pilih: (kode) => pilih(kode as K),
});

function CariSaring({ t, petunjuk, cari, setCari, daftar, hasil, tambah }: { t: T; petunjuk: string; cari: string; setCari: (nilai: string) => void; daftar: Grup[]; hasil: string; tambah?: React.ReactNode }) {
  const [buka, setBuka] = useState(false);
  const tombol = useRef<HTMLButtonElement>(null);
  const aktif = daftar.filter((g) => g.aktif !== "semua");
  const fokusTombol = () => setTimeout(() => tombol.current?.focus());
  const tutup = () => {
    setBuka(false);
    fokusTombol();
  };

  return (
    <div className="cariSaring">
      <div className="barisCari">
        <KotakCari petunjuk={petunjuk} cari={cari} setCari={setCari} />
        <button ref={tombol} type="button" className="garis tombolSaring" aria-haspopup="dialog" onClick={() => setBuka(true)}>
          <FunnelSimpleIcon size={20} weight="bold" aria-hidden />
          Filter
          {aktif.length > 0 && <b>{aktif.length}<span className="sr-only"> {t("aktif", "active")}</span></b>}
        </button>
        {tambah}
      </div>
      {aktif.length > 0 && (
        <ul className="chip">
          {aktif.map((g) => {
            const teks = g.opsi.find(([kode]) => kode === g.aktif)?.[1];
            return (
              <li key={g.label}>
                <button type="button" aria-label={t(`Hapus filter ${teks}`, `Remove filter ${teks}`)} onClick={() => { g.pilih("semua"); fokusTombol(); }}>
                  <span>{teks}<XIcon size={14} weight="bold" aria-hidden /></span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {buka && (
        <Lembar judul="Filter" tutup={tutup} tutupLabel={t("Tutup", "Close")}>
          {daftar.map((g) => (
            <fieldset key={g.label} className="opsiBayar">
              <legend>{g.label}</legend>
              {g.opsi.map(([kode, teks, jumlah]) => (
                <label key={kode}>
                  {teks}
                  {jumlah !== undefined && <small>({jumlah})</small>}
                  <input type="radio" name={g.label} checked={g.aktif === kode} onChange={() => g.pilih(kode)} />
                </label>
              ))}
            </fieldset>
          ))}
          <div className="aksiLembar">
            <button type="button" className="garis" disabled={aktif.length === 0} onClick={() => daftar.forEach((g) => g.pilih("semua"))}>{t("Hapus semua filter", "Clear all filters")}</button>
            <button type="button" className="utama" onClick={tutup}>{hasil}</button>
          </div>
        </Lembar>
      )}
    </div>
  );
}

const mengandung = (isi: string[], cari: string) => isi.join("\n").toLowerCase().includes(cari.trim().toLowerCase());

const cocokJenis = (jenis: Jenis, meja: number | null) => jenis === "semua" || (jenis === "bawa") === (meja === null);

const fokus = (el: Element | null) => setTimeout(() => el instanceof HTMLElement && el.isConnected && el.focus());

const namaMeja = (t: T, no: number) => t(`Meja ${no}`, `Table ${no}`);

const tidakCocok = (t: T, cari: string, adaFilter: boolean, benda: string) => {
  const kata = cari.trim();
  if (!kata) return t(`Tidak ada ${benda} pada filter ini. Hapus filter untuk melihat semua.`, `No ${benda} match this filter. Remove it to see everything.`);
  return adaFilter
    ? t(`Tidak ada ${benda} yang cocok dengan "${kata}" pada filter ini. Ubah kata pencarian atau hapus filter.`, `No ${benda} match "${kata}" with this filter. Change the search or remove the filter.`)
    : t(`Tidak ada ${benda} yang cocok dengan "${kata}". Ubah atau kosongkan pencarian.`, `No ${benda} match "${kata}". Change or clear the search.`);
};

type Yakin = { judul: string; isi: string; tombol: string; jalankan: () => void };

function Konfirmasi({ t, yakin, tutup }: { t: T; yakin: Yakin; tutup: () => void }) {
  const [asalFokus] = useState(() => document.activeElement);
  const selesai = () => {
    tutup();
    fokus(asalFokus);
  };

  return (
    <Lembar judul={yakin.judul} tutup={selesai} tutupLabel={t("Batal", "Cancel")}>
      <p>{yakin.isi}</p>
      <button className="utama" onClick={() => { yakin.jalankan(); selesai(); }}>{yakin.tombol}</button>
    </Lembar>
  );
}

export function Dapur({ t, bahasa, toko }: Props) {
  const labelStatus: Record<StatusPesanan, string> = {
    baru: t("Baru", "New"),
    dimasak: t("Dimasak", "Cooking"),
    siap: t("Siap", "Ready"),
    diantar: t("Diantar", "Served"),
  };
  const kolom: { status: StatusPesanan; judul: string; lanjut?: [StatusPesanan, string] }[] = [
    { status: "baru", judul: t("Pesanan baru", "New orders"), lanjut: ["dimasak", t("Mulai masak", "Start cooking")] },
    { status: "dimasak", judul: t("Sedang dimasak", "Cooking"), lanjut: ["siap", t("Tandai siap", "Mark ready")] },
    { status: "siap", judul: t("Siap diantar", "Ready to serve") },
  ];

  return (
    <>
      <h1>{t("Dapur", "Kitchen")}</h1>
      <div className="kolom">
        {kolom.map((k) => {
          const isi = toko.pesanan.filter((p) => p.status === k.status);
          return (
            <section key={k.status}>
              <h2>{k.judul} ({isi.length})</h2>
              {isi.length === 0 && <p className="redup">{t("Tidak ada pesanan.", "No orders.")}</p>}
              {isi.map((p) => (
                <article key={p.no} className="tiket">
                  <header>
                    <strong>{asal(t, p.meja, p.atasNama)}</strong>
                    <span>#{p.no}</span>
                  </header>
                  <span className="status" data-status={p.status}>{labelStatus[p.status]}</span>
                  <ul>
                    {p.baris.map((b) => (
                      <li key={b.kode + b.oleh}><b>{b.jumlah}x</b> {b.nama[bahasa]}{b.catatan && <small className="catatanTiket">{b.catatan}</small>}</li>
                    ))}
                  </ul>
                  {p.catatan && <p className="pesanDapur">{t("Catatan", "Note")}: {p.catatan}</p>}
                  {k.lanjut && (
                    <button className="utama" onClick={() => toko.ubahPesanan(p.no, { status: k.lanjut![0] })}>{k.lanjut[1]}</button>
                  )}
                </article>
              ))}
            </section>
          );
        })}
      </div>
      <Ketersediaan t={t} bahasa={bahasa} toko={toko} />
    </>
  );
}

function AturPax({ t, toko, meja }: { t: T; toko: Toko; meja: Meja }) {
  return (
    <div className="jumlah" role="group" aria-label={t(`Jumlah orang di meja ${meja.no}`, `Party size at table ${meja.no}`)}>
      <button type="button" aria-label={t(`Kurangi orang di meja ${meja.no}`, `Remove a person from table ${meja.no}`)} disabled={meja.pax <= Math.max(1, meja.tamu.length)} onClick={() => toko.aturPax(meja.no, meja.pax - 1)}><MinusIcon size={18} weight="bold" aria-hidden /></button>
      <span aria-live="polite">{t(`${meja.pax} orang`, `${meja.pax} ${meja.pax === 1 ? "person" : "people"}`)}</span>
      <button type="button" aria-label={t(`Tambah orang di meja ${meja.no}`, `Add a person to table ${meja.no}`)} disabled={meja.pax >= MAKS_PAX} onClick={() => toko.aturPax(meja.no, meja.pax + 1)}><PlusIcon size={18} weight="bold" aria-hidden /></button>
    </div>
  );
}

const ringkasMeja = (toko: Toko, m: Meja) => {
  const pesanan = toko.pesanan.filter((p) => p.meja === m.no);
  const tagihan = pesanan.filter((p) => !p.lunas).reduce((n, p) => n + total(p.baris), 0);
  const siap = pesanan.filter((p) => p.status === "siap").length;
  const belumDiantar = pesanan.filter((p) => p.status !== "diantar").length;
  const selesai = pesanan.length > 0 && belumDiantar === 0;
  const perhatian = m.panggilan ? "panggilan" : siap ? "antar" : selesai ? (tagihan > 0 ? "tagihan" : "tanya") : null;
  return { pesanan, tagihan, belumDiantar, selesai, perhatian } as const;
};

const isiPesanan = (p: Pesanan, bahasa: Bahasa) => p.baris.map((b) => `${b.jumlah}x ${b.nama[bahasa]}`).join(", ");

const teksPanggilan = (t: T, m: Meja) => {
  if (m.panggilan === "bill" && m.caraBayar) {
    return m.caraBayar === "kartu" ? t("Bayar kartu", "Paying by card") : t("Bayar tunai", "Paying by cash");
  }
  return { bantuan: t("Minta bantuan", "Needs help"), bill: t("Minta bill", "Wants the bill"), tambah: t("Mau pesan lagi", "Wants to order more") }[m.panggilan!];
};

const tanyaSelesai = (t: T) => t("Semua sudah diantar. Tanyakan bayar atau pesan lagi.", "All served. Ask: pay now or order more?");

type AksiMeja = { tangani: (no: number) => void; terima: (no: number, jumlah: number) => void; antar: (no: number) => void };

function LembarMeja({ t, bahasa, toko, meja, aksi, tutupMeja, tutup }: Props & { meja: Meja; aksi: AksiMeja; tutupMeja: () => void; tutup: () => void }) {
  const { pesanan, tagihan, belumDiantar, selesai } = ringkasMeja(toko, meja);
  const siap = pesanan.find((p) => p.status === "siap");
  const utama = meja.panggilan ? (meja.panggilan === "bill" && tagihan > 0 ? "terima" : "tangani") : siap ? "antar" : "terima";
  const kelas = (jenis: typeof utama) => (jenis === utama ? "utama" : "garis");
  const alasan = [
    tagihan > 0 && t(`tagihan ${rupiah(tagihan)} belum dibayar`, `${rupiah(tagihan)} is unpaid`),
    belumDiantar > 0 && t(`${belumDiantar} pesanan belum diantar`, `${belumDiantar} ${belumDiantar === 1 ? "order is" : "orders are"} not served`),
  ].filter(Boolean).join(t(" dan ", " and "));

  return (
    <Lembar judul={t(`Meja ${meja.no}`, `Table ${meja.no}`)} tutup={tutup} tutupLabel={t("Kembali", "Back")}>
      {!meja.aktif ? (
        <>
          <p>{t("Meja kosong. QR meja tidak bisa dipakai sampai meja diaktifkan.", "Empty table. Its QR code does not work until you activate it.")}</p>
          <button type="button" className="utama" onClick={() => toko.aktifkanMeja(meja.no)}>{t("Aktifkan meja", "Activate table")}</button>
        </>
      ) : (
        <>
          <section className="bagianMeja">
            <h3>{t("Jumlah orang", "Party size")}</h3>
            <AturPax t={t} toko={toko} meja={meja} />
            <p>
              {meja.tamu.length
                ? t(`${meja.tamu.length} dari ${meja.pax} tamu: ${meja.tamu.join(", ")}`, `${meja.tamu.length} of ${meja.pax} guests: ${meja.tamu.join(", ")}`)
                : t("Menunggu tamu", "Waiting for guests")}
            </p>
          </section>
          {meja.panggilan && (
            <section className="bagianMeja">
              <h3>{t("Panggilan", "Call")}</h3>
              <p className="status" data-status="baru">{teksPanggilan(t, meja)}</p>
              <button type="button" className={kelas("tangani")} onClick={() => aksi.tangani(meja.no)}>{t("Sudah ditangani", "Handled")}</button>
            </section>
          )}
          <section className="bagianMeja">
            <h3>{t("Pesanan", "Orders")}</h3>
            {pesanan.length === 0 && <p className="redup">{t("Belum ada pesanan.", "No orders yet.")}</p>}
            <ul className="rincian">
              {pesanan.map((p) => (
                <li key={p.no}>
                  <div>
                    <span>#{p.no}, {p.atasNama}</span>
                    <small>{isiPesanan(p, bahasa)}</small>
                  </div>
                  {p.status === "siap" ? (
                    <button type="button" className={p === siap ? kelas("antar") : "garis"} onClick={() => aksi.antar(p.no)}>{t("Sudah diantar", "Served")}</button>
                  ) : (
                    <span className="status" data-status={p.status}>
                      {p.status === "baru" ? t("Baru", "New") : p.status === "dimasak" ? t("Dimasak", "Cooking") : t("Diantar", "Served")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            {selesai && <p>{tanyaSelesai(t)}</p>}
          </section>
          {pesanan.length > 0 && (
            <section className="bagianMeja">
              <h3>{t("Tagihan", "Bill")}</h3>
              <p>{tagihan > 0 ? `${t("Belum dibayar", "Unpaid")} ${rupiah(tagihan)}` : t("Sudah lunas.", "Paid in full.")}</p>
              {tagihan > 0 && <button type="button" className={kelas("terima")} onClick={() => aksi.terima(meja.no, tagihan)}>{t("Terima pembayaran", "Take payment")}</button>}
            </section>
          )}
          <section className="bagianMeja">
            <button type="button" className="garis" disabled={!toko.bisaDinonaktifkan(meja.no)} aria-describedby={alasan ? "alasan-tutup" : undefined} onClick={tutupMeja}>
              {t("Tutup meja", "Close table")}
            </button>
            {alasan && <p id="alasan-tutup" className="redup">{t(`Belum bisa ditutup: ${alasan}.`, `Cannot close yet: ${alasan}.`)}</p>}
          </section>
        </>
      )}
    </Lembar>
  );
}

function useAksiMeja(t: T, toko: Toko) {
  const [yakin, setYakin] = useState<Yakin | null>(null);
  const tanyaTerima = (siapa: string, jumlah: number, jalankan: () => void) =>
    setYakin({
      judul: t("Pembayaran sudah diterima?", "Payment received?"),
      isi: `${siapa}, ${rupiah(jumlah)}`,
      tombol: t("Ya, sudah diterima", "Yes, received"),
      jalankan,
    });
  const aksi: AksiMeja = {
    tangani: (no) => toko.ubahMeja(no, { panggilan: null, caraBayar: undefined }),
    terima: (no, jumlah) => tanyaTerima(namaMeja(t, no), jumlah, () => { toko.lunasiMeja(no); if (toko.meja.find((m) => m.no === no)?.panggilan === "bill") toko.ubahMeja(no, { panggilan: null, caraBayar: undefined }); }),
    antar: (no) => toko.ubahPesanan(no, { status: "diantar" }),
  };
  const tutupMeja = (no: number) =>
    setYakin({
      judul: t(`Tutup meja ${no}?`, `Close table ${no}?`),
      isi: t("Jumlah orang, daftar tamu, dan riwayat pesanan meja ini dihapus. QR meja tidak bisa dipakai sampai diaktifkan lagi.", "Party size, guests and this table's order history are cleared. The QR code stops working until you activate it again."),
      tombol: t("Ya, tutup meja", "Yes, close table"),
      jalankan: () => toko.kosongkanMeja(no),
    });
  return { yakin, setYakin, tanyaTerima, aksi, tutupMeja };
}

function DenahMeja({ t, bahasa, toko }: Props) {
  const [saringMeja, setSaringMeja] = useState<"semua" | "perhatian" | "aktif" | "mati">("semua");
  const [cariMeja, setCariMeja] = useState("");
  const [dipilih, setDipilih] = useState<number | null>(null);
  const { yakin, setYakin, aksi, tutupMeja } = useAksiMeja(t, toko);
  const pemicu = useRef<HTMLElement | null>(null);

  const perhatian = {
    panggilan: [BellRingingIcon, t("Panggilan", "Calling")],
    antar: [BowlFoodIcon, t("Antar", "Serve")],
    tagihan: [ReceiptIcon, t("Tagih", "Collect")],
    tanya: [QuestionIcon, t("Tanyakan", "Check in")],
  } as const;
  const daftarMeja = toko.meja.filter(
    (m) =>
      (saringMeja === "semua" ? true : saringMeja === "perhatian" ? ringkasMeja(toko, m).perhatian !== null : m.aktif === (saringMeja === "aktif")) &&
      mengandung([namaMeja(t, m.no), ...m.tamu], cariMeja),
  );
  const pilihanMeja: [typeof saringMeja, string, number?][] = [
    ["semua", t("Semua meja", "All tables")],
    ["perhatian", t("Perlu perhatian", "Needs attention"), toko.meja.filter((m) => ringkasMeja(toko, m).perhatian).length],
    ["aktif", t("Terisi", "In use"), toko.meja.filter((m) => m.aktif).length],
    ["mati", t("Kosong", "Empty"), toko.meja.filter((m) => !m.aktif).length],
  ];
  const mejaDipilih = toko.meja.find((m) => m.no === dipilih);

  return (
    <>
      <CariSaring
        t={t}
        petunjuk={t("Cari meja / nama tamu", "Search table / guest")}
        cari={cariMeja}
        setCari={setCariMeja}
        daftar={[grup(t("Tampilkan meja", "Show tables"), pilihanMeja, saringMeja, setSaringMeja)]}
        hasil={t(`Tampilkan ${daftarMeja.length} meja`, `Show ${daftarMeja.length} ${daftarMeja.length === 1 ? "table" : "tables"}`)}
      />
      {daftarMeja.length === 0 && <p className="redup">{tidakCocok(t, cariMeja, saringMeja !== "semua", t("meja", "tables"))}</p>}
      <ul className="denah">
        {daftarMeja.map((m) => {
          const status = ringkasMeja(toko, m).perhatian;
          const [Ikon, teks] = status ? perhatian[status] : [null, null];
          return (
            <li key={m.no}>
              <button type="button" aria-haspopup="dialog" data-aktif={m.aktif} data-perhatian={status !== null} onClick={(e) => { pemicu.current = e.currentTarget; setDipilih(m.no); }}>
                <strong><span className="sr-only">{t("Meja", "Table")} </span>{m.no}</strong>
                <span>{m.aktif ? t(`Terisi ${m.tamu.length}/${m.pax}`, `In use ${m.tamu.length}/${m.pax}`) : t("Kosong", "Empty")}</span>
                <span className="titik" aria-hidden>
                  {Array.from({ length: m.pax }, (_, i) => <i key={i} data-isi={i < m.tamu.length} />)}
                </span>
                {Ikon && <em><Ikon size={18} weight="bold" aria-hidden />{teks}</em>}
              </button>
            </li>
          );
        })}
      </ul>
      {mejaDipilih && (
        <LembarMeja t={t} bahasa={bahasa} toko={toko} meja={mejaDipilih} aksi={aksi} tutupMeja={() => tutupMeja(mejaDipilih.no)} tutup={() => { setDipilih(null); fokus(pemicu.current); }} />
      )}
      {yakin && <Konfirmasi t={t} yakin={yakin} tutup={() => setYakin(null)} />}
    </>
  );
}

const STATUS_PESANAN: Record<StatusPesanan, [id: string, en: string]> = {
  baru: ["Baru", "New"],
  dimasak: ["Dimasak", "Cooking"],
  siap: ["Siap diantar", "Ready to serve"],
  diantar: ["Sudah diantar", "Served"],
};

function LembarPesanan({ t, bahasa, pesanan: p, tutup }: { t: T; bahasa: Bahasa; pesanan: Pesanan; tutup: () => void }) {
  return (
    <Lembar judul={t(`Pesanan #${p.no}`, `Order #${p.no}`)} tutup={tutup} tutupLabel={t("Tutup", "Close")}>
      <dl className="angka">
        <dt>{t("Asal", "From")}</dt>
        <dd>{p.meja === null ? [t("Bawa pulang", "Take away"), p.kode].filter(Boolean).join(", ") : namaMeja(t, p.meja)}</dd>
        <dt>{t("Pemesan", "Name")}</dt>
        <dd>{p.atasNama}</dd>
        <dt>Status</dt>
        <dd><span className="status" data-status={p.status}>{t(...STATUS_PESANAN[p.status])}</span></dd>
      </dl>
      <ul className="rincian">
        {p.baris.map((b) => (
          <li key={b.kode + b.oleh}>
            <div>
              <span>{b.jumlah}x {b.nama[bahasa]}</span>
              <small>{t(`${rupiah(b.harga)} per item, dipesan ${b.oleh}`, `${rupiah(b.harga)} each, ordered by ${b.oleh}`)}</small>
              {b.catatan && <small><em>{t("Catatan", "Note")}: {b.catatan}</em></small>}
            </div>
            <span>{rupiah(b.harga * b.jumlah)}</span>
          </li>
        ))}
      </ul>
      {p.catatan && <p className="pesanDapur">{t("Catatan pesanan", "Order note")}: {p.catatan}</p>}
      <dl className="angka">
        <dt>Total</dt>
        <dd className="jumlahAkhir">{rupiah(total(p.baris))}</dd>
        <dt>{t("Pembayaran", "Payment")}</dt>
        <dd>{p.lunas ? t("Lunas", "Paid") : t("Belum bayar", "Unpaid")}</dd>
      </dl>
    </Lembar>
  );
}

type JenisTugas = "panggilan" | "antar" | "tagihan";

type Tugas = {
  kunci: string;
  jenis: JenisTugas[];
  meja: number | null;
  judul: string;
  label: string;
  rinci: string[];
  cari: string[];
  aksi: [teks: string, jalankan: () => void][];
};

export function Pelayan({ t, bahasa, toko }: Props) {
  const [tab, setTab] = useState<"tugas" | "meja" | "menu">("tugas");
  const [jenisTugas, setJenisTugas] = useState<"semua" | JenisTugas>("semua");
  const [jenisPesanan, setJenisPesanan] = useState<Jenis>("semua");
  const [statusDapur, setStatusDapur] = useState<"semua" | "baru" | "dimasak">("semua");
  const [cariTugas, setCariTugas] = useState("");
  const { yakin, setYakin, tanyaTerima, aksi } = useAksiMeja(t, toko);
  const [rinciNo, setRinciNo] = useState<number | null>(null);
  const pemicu = useRef<HTMLElement | null>(null);
  const dirinci = toko.pesanan.find((p) => p.no === rinciNo);

  const orang = (m: Meja) => t(`${m.pax} orang`, `${m.pax} ${m.pax === 1 ? "person" : "people"}`);
  const belumBayar = (jumlah: number) => t(`belum bayar ${rupiah(jumlah)}`, `${rupiah(jumlah)} unpaid`);
  const cariPesanan = (p: Pesanan) => [p.atasNama, ...p.baris.flatMap((b) => [b.oleh, b.nama[bahasa]]), `#${p.no}`, asal(t, p.meja, p.atasNama)];

  const kartuMeja = (m: Meja, panggilan: boolean): Tugas => {
    const { pesanan, tagihan, selesai } = ringkasMeja(toko, m);
    const bayar = tagihan > 0 && (!panggilan || m.panggilan === "bill");
    const tombol: Tugas["aksi"] = [];
    if (bayar) tombol.push([t("Terima pembayaran", "Take payment"), () => aksi.terima(m.no, tagihan)]);
    if (panggilan) tombol.push([t("Sudah ditangani", "Handled"), () => aksi.tangani(m.no)]);
    return {
      kunci: `${panggilan ? "panggil" : "tagih"}-${m.no}`,
      jenis: panggilan ? (bayar ? ["panggilan", "tagihan"] : ["panggilan"]) : ["tagihan"],
      meja: m.no,
      judul: namaMeja(t, m.no),
      label: panggilan ? teksPanggilan(t, m) : t("Tagihan", "Bill"),
      rinci: [bayar ? `${orang(m)}, ${belumBayar(tagihan)}` : orang(m), ...(!panggilan && selesai ? [tanyaSelesai(t)] : [])],
      cari: [namaMeja(t, m.no), ...m.tamu, ...pesanan.flatMap(cariPesanan)],
      aksi: tombol,
    };
  };

  const tugas: Tugas[] = [
    ...toko.meja.filter((m) => m.panggilan).map((m) => kartuMeja(m, true)),
    ...toko.pesanan.filter((p) => p.status === "siap").map((p): Tugas => ({
      kunci: `antar-${p.no}`,
      jenis: ["antar"],
      meja: p.meja,
      judul: asal(t, p.meja, p.atasNama),
      label: t("Siap diantar", "Ready to serve"),
      rinci: [`#${p.no}: ${isiPesanan(p, bahasa)}`],
      cari: cariPesanan(p),
      aksi: [[t("Sudah diantar", "Served"), () => aksi.antar(p.no)]],
    })),
    ...toko.meja.filter((m) => { const r = ringkasMeja(toko, m); return r.selesai && r.tagihan > 0 && m.panggilan !== "bill"; }).map((m) => kartuMeja(m, false)),
    ...toko.pesanan.filter((p) => p.meja === null && !p.lunas).map((p): Tugas => ({
      kunci: `bayar-${p.no}`,
      jenis: ["tagihan"],
      meja: null,
      judul: asal(t, p.meja, p.atasNama),
      label: t("Tagihan", "Bill"),
      rinci: [`#${p.no}, ${belumBayar(total(p.baris))}`],
      cari: cariPesanan(p),
      aksi: [[t("Terima pembayaran", "Take payment"), () => tanyaTerima(`${p.atasNama}, #${p.no}`, total(p.baris), () => toko.ubahPesanan(p.no, { lunas: true }))]],
    })),
  ];
  const daftarTugas = tugas.filter((x) => (jenisTugas === "semua" || x.jenis.includes(jenisTugas)) && cocokJenis(jenisPesanan, x.meja) && mengandung(x.cari, cariTugas));
  const dapur = toko.pesanan.filter((p) => p.status === "baru" || p.status === "dimasak");
  const daftarDapur = dapur.filter((p) => (statusDapur === "semua" || p.status === statusDapur) && cocokJenis(jenisPesanan, p.meja) && mengandung(cariPesanan(p), cariTugas));

  const hitungJenis = (jenis: JenisTugas) => tugas.filter((x) => x.jenis.includes(jenis)).length;
  const pilihanTugas: [typeof jenisTugas, string, number?][] = [
    ["semua", t("Semua", "All")],
    ["panggilan", t("Panggilan", "Calls"), hitungJenis("panggilan")],
    ["antar", t("Antar pesanan", "Deliveries"), hitungJenis("antar")],
    ["tagihan", t("Terima tagihan", "Payments"), hitungJenis("tagihan")],
  ];
  const pilihanJenis: [Jenis, string, number?][] = [
    ["semua", t("Semua", "All")],
    ["meja", t("Makan di sini", "Dine in"), tugas.filter((x) => x.meja !== null).length],
    ["bawa", t("Bawa pulang", "Take away"), tugas.filter((x) => x.meja === null).length],
  ];
  const pilihanDapur: [typeof statusDapur, string, number?][] = [
    ["semua", t("Semua", "All")],
    ["baru", t("Baru", "New"), dapur.filter((p) => p.status === "baru").length],
    ["dimasak", t("Dimasak", "Cooking"), dapur.filter((p) => p.status === "dimasak").length],
  ];

  return (
    <div className="pelayan">
      <h1>{t("Pelayan", "Waiter")}</h1>
      <div className="tabAtas" role="group" aria-label={t("Tampilkan", "Show")}>
        <button type="button" aria-pressed={tab === "tugas"} onClick={() => setTab("tugas")}>
          {t("Tugas", "Tasks")}
          {tugas.length > 0 && <b>{tugas.length}</b>}
        </button>
        <button type="button" aria-pressed={tab === "meja"} onClick={() => setTab("meja")}>{t("Meja", "Tables")}</button>
        <button type="button" aria-pressed={tab === "menu"} onClick={() => setTab("menu")}>Menu</button>
      </div>

      <section hidden={tab !== "tugas"} aria-label={t("Tugas", "Tasks")}>
        <CariSaring
          t={t}
          petunjuk={t("Cari nama / menu / no.", "Search name / menu / no.")}
          cari={cariTugas}
          setCari={setCariTugas}
          daftar={[
            grup(t("Jenis tugas", "Task type"), pilihanTugas, jenisTugas, setJenisTugas),
            grup(t("Jenis pesanan", "Order type"), pilihanJenis, jenisPesanan, setJenisPesanan),
            grup(t("Status pesanan", "Order status"), pilihanDapur, statusDapur, setStatusDapur),
          ]}
          hasil={t(`Tampilkan ${daftarTugas.length} tugas, ${daftarDapur.length} pesanan`, `Show ${daftarTugas.length} ${daftarTugas.length === 1 ? "task" : "tasks"}, ${daftarDapur.length} ${daftarDapur.length === 1 ? "order" : "orders"}`)}
        />
        {daftarTugas.length === 0 ? (
          <p className="redup">
            {tugas.length
              ? tidakCocok(t, cariTugas, jenisTugas !== "semua" || jenisPesanan !== "semua", t("tugas", "tasks"))
              : t("Tidak ada tugas sekarang. Panggilan meja, pesanan siap, dan tagihan akan muncul di sini.", "Nothing to do right now. Table calls, ready orders and bills show up here.")}
          </p>
        ) : (
          <ul className="tugas">
            {daftarTugas.map((x) => (
              <li key={x.kunci}>
                <header>
                  <h2>{x.judul}</h2>
                  <span className="status" data-status={x.jenis[0] === "panggilan" ? "baru" : x.jenis[0] === "antar" ? "siap" : undefined}>{x.label}</span>
                </header>
                {x.rinci.map((teks) => <p key={teks}>{teks}</p>)}
                {x.aksi.map(([teks, jalankan], i) => (
                  <button key={teks} type="button" className={i === 0 ? "utama" : "garis"} onClick={jalankan}>{teks}</button>
                ))}
              </li>
            ))}
          </ul>
        )}
        <h2>{t("Pesanan", "Orders")} ({daftarDapur.length})</h2>
        {daftarDapur.length === 0 ? (
          <p className="redup">{dapur.length ? tidakCocok(t, cariTugas, statusDapur !== "semua" || jenisPesanan !== "semua", t("pesanan", "orders")) : t("Tidak ada pesanan yang menunggu dapur.", "No orders waiting on the kitchen.")}</p>
        ) : (
          <ul className="rincian barisPesanan">
            {daftarDapur.map((p) => (
              <li key={p.no}>
                <button type="button" aria-haspopup="dialog" onClick={(e) => { pemicu.current = e.currentTarget; setRinciNo(p.no); }}>
                  <span className="utamaBaris">
                    <span>{asal(t, p.meja, p.atasNama)}, #{p.no}</span>
                    <small>{isiPesanan(p, bahasa)}</small>
                  </span>
                  <span className="status" data-status={p.status}>{t(...STATUS_PESANAN[p.status])}</span>
                  <CaretRightIcon size={18} weight="bold" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section hidden={tab !== "meja"} aria-label={t("Meja", "Tables")}>
        <DenahMeja t={t} bahasa={bahasa} toko={toko} />
      </section>

      <div hidden={tab !== "menu"}>
        <Ketersediaan t={t} bahasa={bahasa} toko={toko} pelayan />
      </div>

      {dirinci && <LembarPesanan t={t} bahasa={bahasa} pesanan={dirinci} tutup={() => { setRinciNo(null); fokus(pemicu.current); }} />}
      {yakin && <Konfirmasi t={t} yakin={yakin} tutup={() => setYakin(null)} />}
    </div>
  );
}

function Galat({ id, pesan }: { id: string; pesan?: string }) {
  if (!pesan) return null;
  return (
    <p id={id} className="galat">
      <WarningCircleIcon size={18} weight="bold" aria-hidden />
      {pesan}
    </p>
  );
}

type PropsIsian = React.InputHTMLAttributes<HTMLInputElement> & { label: string; galat?: string; bantuan?: string };

function Isian({ label, galat, bantuan, ...input }: PropsIsian) {
  const id = useId();
  return (
    <div className="isian">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={galat ? true : undefined} aria-describedby={galat ? `${id}-galat` : bantuan ? `${id}-bantuan` : undefined} {...input} />
      {bantuan && !galat && <small id={`${id}-bantuan`}>{bantuan}</small>}
      <Galat id={`${id}-galat`} pesan={galat} />
    </div>
  );
}

type PropsPilihan<K extends string> = {
  judul: string;
  opsi: readonly (readonly [K, string])[];
  nilai: string;
  pilih: (kode: K) => void;
  galat?: string;
  terkunci?: boolean;
  alasan?: string;
};

// Saat terkunci, hanya pilihan yang sedang aktif yang tetap menyala.
function Pilihan<K extends string>({ judul, opsi, nilai, pilih, galat, terkunci, alasan }: PropsPilihan<K>) {
  const id = useId();
  return (
    <fieldset className="pilihan" data-galat={galat ? true : undefined} aria-describedby={galat ? `${id}-galat` : alasan}>
      <legend>{judul}</legend>
      <div>
        {opsi.map(([kode, teks]) => (
          <label key={kode}>
            <input type="radio" name={id} checked={nilai === kode} disabled={terkunci && nilai !== kode} onChange={() => pilih(kode)} />
            {teks}
          </label>
        ))}
      </div>
      <Galat id={`${id}-galat`} pesan={galat} />
    </fieldset>
  );
}

const fokusGalat = (form: HTMLFormElement) =>
  setTimeout(() => form.querySelector<HTMLElement>('[aria-invalid="true"], [data-galat] input')?.focus());

function Laporan({ t, bahasa, toko }: Props) {
  const [periode, setPeriode] = useState<keyof typeof LAPORAN>("harian");
  const laporan = LAPORAN[periode];
  const puncak = Math.max(...laporan.titik.map(([, v]) => v));
  const namaMenu = (kode: string) => (toko.menu.find((m) => m.kode === kode) ?? MENU_AWAL.find((m) => m.kode === kode))?.nama[bahasa];

  return (
    <>
      <div className="tab" role="group" aria-label={t("Periode laporan", "Report period")}>
        {(Object.keys(LAPORAN) as (keyof typeof LAPORAN)[]).map((k) => (
          <button key={k} type="button" aria-pressed={k === periode} onClick={() => setPeriode(k)}>{LAPORAN[k].label[bahasa]}</button>
        ))}
      </div>
      <div className="ringkas">
        <p><strong>{rupiah(laporan.pendapatan)}</strong>{t("Total pendapatan (data contoh)", "Total revenue (sample data)")}</p>
        <p><strong>{laporan.transaksi.toLocaleString("id-ID")}</strong>{t("Transaksi", "Transactions")}</p>
        <p><strong>{rupiah(Math.round(laporan.pendapatan / laporan.transaksi))}</strong>{t("Rata-rata per transaksi", "Average per transaction")}</p>
      </div>
      <div className="duaKolom">
        <div>
          <h2>{t("Pendapatan (ribuan rupiah)", "Revenue (thousand rupiah)")}</h2>
          <ul className="grafik">
            {laporan.titik.map(([label, nilai]) => (
              <li key={label}>
                <small>{nilai.toLocaleString("id-ID")}</small>
                <span style={{ height: `${(nilai / puncak) * 180}px` }} />
                <small>{label}</small>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{t("Terlaris bulan ini", "Best sellers this month")}</h2>
          <ol className="laris">
            {TERLARIS.map(([kode, porsi]) => (
              <li key={kode}>
                <span>{namaMenu(kode)}</span>
                <span>{porsi} {t("porsi", "sold")}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}

function FotoMenu({ menu, ukuran }: { menu?: Menu; ukuran: number }) {
  return (
    <span className="foto">
      {menu?.foto ? <Image src={menu.foto} alt="" fill sizes={`${ukuran}px`} /> : <ImageIcon size={24} weight="bold" aria-hidden />}
    </span>
  );
}

type PropsLembarMenu = {
  t: T;
  bahasa: Bahasa;
  menu?: Menu;
  habis: boolean;
  simpan: (menu: Menu, tersedia: boolean) => void;
  hapus: () => void;
  tutup: () => void;
};

function LembarMenu({ t, bahasa, menu, habis, simpan, hapus, tutup }: PropsLembarMenu) {
  const [nama, setNama] = useState(menu?.nama[bahasa] ?? "");
  const [ket, setKet] = useState(menu?.ket[bahasa] ?? "");
  const [harga, setHarga] = useState(menu ? String(menu.harga) : "");
  const [kategori, setKategori] = useState<Kategori | "">(menu?.kategori ?? "");
  const [sub, setSub] = useState(menu?.sub ?? "");
  const [jenis, setJenis] = useState(menu?.jenis ?? "");
  const [sedia, setSedia] = useState<"ya" | "tidak">(habis ? "tidak" : "ya");
  const [dicoba, setDicoba] = useState(false);
  const idKet = useId();

  const subs = kategori ? SUB[kategori] : undefined;
  const jenisPilihan = subs?.find((x) => x.kode === sub)?.anak;
  const galat = {
    nama: nama.trim() ? undefined : t("Nama menu wajib diisi.", "Enter the item name."),
    harga: /^\d+$/.test(harga.trim()) && Number(harga) > 0 ? undefined : t("Isi angka lebih dari 0, tanpa titik. Contoh: 22000.", "Enter a number above 0, no separators. Example: 22000."),
    kategori: kategori ? undefined : t("Pilih kategori.", "Choose a category."),
    sub: subs && !sub ? t("Pilih sub kategori.", "Choose a subcategory.") : undefined,
    jenis: jenisPilihan && !jenis ? t("Pilih jenis.", "Choose a type.") : undefined,
  };
  const tampil: Partial<typeof galat> = dicoba ? galat : {};
  const bahasaTeks = t("Mengubah teks bahasa Indonesia.", "This edits the English text.");

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setDicoba(true);
    if (!kategori || Object.values(galat).some(Boolean)) {
      fokusGalat(e.currentTarget);
      return;
    }
    const teks = (lama: Menu["nama"] | undefined, nilai: string) => (lama ? { ...lama, [bahasa]: nilai } : { id: nilai, en: nilai });
    simpan(
      {
        ...menu,
        kode: menu?.kode ?? crypto.randomUUID(),
        nama: teks(menu?.nama, nama.trim()),
        ket: teks(menu?.ket, ket.trim()),
        harga: Number(harga),
        kategori,
        sub: sub || undefined,
        jenis: jenis || undefined,
      },
      sedia === "ya",
    );
  }

  return (
    <Lembar judul={menu ? t("Ubah menu", "Edit item") : t("Tambah menu", "Add item")} tutup={tutup} tutupLabel={t("Batal", "Cancel")}>
      <form className="formAdmin" noValidate onSubmit={kirim}>
        <div className="pratinjau">
          <FotoMenu menu={menu} ukuran={88} />
          {!menu?.foto && <p className="redup">{t("Belum ada foto. Contoh ini belum bisa mengunggah foto.", "No photo yet. This sample cannot upload photos.")}</p>}
        </div>
        <Isian label={t("Nama menu", "Item name")} value={nama} onChange={(e) => setNama(e.target.value)} galat={tampil.nama} bantuan={menu ? bahasaTeks : undefined} />
        <div className="isian">
          <label htmlFor={idKet}>{t("Deskripsi", "Description")}</label>
          <textarea id={idKet} rows={2} value={ket} onChange={(e) => setKet(e.target.value)} />
        </div>
        <Isian label={t("Harga (Rp)", "Price (Rp)")} inputMode="numeric" value={harga} onChange={(e) => setHarga(e.target.value)} galat={tampil.harga} />
        <Pilihan
          judul={t("Kategori", "Category")}
          opsi={(Object.keys(KATEGORI) as Kategori[]).map((k) => [k, KATEGORI[k][bahasa]] as const)}
          nilai={kategori}
          pilih={(k) => { setKategori(k); setSub(""); setJenis(""); }}
          galat={tampil.kategori}
        />
        {subs && (
          <Pilihan judul={t("Sub kategori", "Subcategory")} opsi={subs.map((x) => [x.kode, x.nama[bahasa]] as const)} nilai={sub} pilih={(k) => { setSub(k); setJenis(""); }} galat={tampil.sub} />
        )}
        {jenisPilihan && (
          <Pilihan judul={t("Jenis", "Type")} opsi={jenisPilihan.map((x) => [x.kode, x.nama[bahasa]] as const)} nilai={jenis} pilih={setJenis} galat={tampil.jenis} />
        )}
        <Pilihan judul={t("Ketersediaan", "Availability")} opsi={[["ya", t("Tersedia", "Available")], ["tidak", t("Habis", "Sold out")]]} nilai={sedia} pilih={setSedia} />
        {menu && (
          <button type="button" className="garis hapus" onClick={hapus}>
            <TrashIcon size={20} weight="bold" aria-hidden />
            {t("Hapus menu", "Delete item")}
          </button>
        )}
        <div className="simpan">
          <button className="utama">{menu ? t("Simpan perubahan", "Save changes") : t("Tambah menu", "Add item")}</button>
        </div>
      </form>
    </Lembar>
  );
}

function TombolTambah({ label, teks, buka, ref }: { label: string; teks: string; buka: () => void; ref: React.Ref<HTMLButtonElement> }) {
  return (
    <button ref={ref} type="button" className="utama tombolTambah" aria-label={label} aria-haspopup="dialog" onClick={buka}>
      <PlusIcon size={18} weight="bold" aria-hidden />
      {teks}
    </button>
  );
}

function useLembarDaftar() {
  const [buka, setBuka] = useState<string | null>(null);
  const [kabar, setKabar] = useState("");
  const pemicu = useRef<HTMLElement | null>(null);
  const tombolTambah = useRef<HTMLButtonElement>(null);
  return {
    buka,
    kabar,
    tombolTambah,
    mulai: (kode: string, el?: HTMLElement) => {
      pemicu.current = el ?? tombolTambah.current;
      setKabar("");
      setBuka(kode);
    },
    selesai: (pesan = "") => {
      setBuka(null);
      setKabar(pesan);
      setTimeout(() => (pemicu.current?.isConnected ? pemicu.current : tombolTambah.current)?.focus());
    },
  };
}

function KelolaMenu({ t, bahasa, toko }: Props) {
  const [saring, setSaring] = useState<Saring>(SEMUA);
  const [sedia, setSedia] = useState<"semua" | "tersedia" | "habis">("semua");
  const [cari, setCari] = useState("");
  const [yakin, setYakin] = useState<Yakin | null>(null);
  const { buka, kabar, tombolTambah, mulai, selesai } = useLembarDaftar();

  const habis = (m: Menu) => toko.habis.includes(m.kode);
  const daftar = toko.menu.filter(
    (m) => lolos(m, saring) && (sedia === "semua" || (sedia === "habis") === habis(m)) && mengandung([m.nama[bahasa]], cari),
  );
  const dipilih = toko.menu.find((m) => m.kode === buka);
  const pilihanSedia: [typeof sedia, string, number?][] = [
    ["semua", t("Semua", "All")],
    ["tersedia", t("Tersedia", "Available"), toko.menu.filter((m) => !habis(m)).length],
    ["habis", t("Habis", "Sold out"), toko.menu.filter(habis).length],
  ];

  function simpan(baru: Menu, tersedia: boolean) {
    toko.setMenu((lama) => (dipilih ? lama.map((m) => (m.kode === baru.kode ? baru : m)) : [...lama, baru]));
    if (tersedia === toko.habis.includes(baru.kode)) toko.gantiHabis(baru.kode);
    selesai(t(`${baru.nama.id} disimpan.`, `${baru.nama.en} saved.`));
  }

  const hapus = (menu: Menu) =>
    setYakin({
      judul: t("Hapus menu ini?", "Delete this item?"),
      isi: menu.nama[bahasa],
      tombol: t("Ya, hapus", "Yes, delete"),
      jalankan: () => {
        toko.setMenu((lama) => lama.filter((m) => m.kode !== menu.kode));
        selesai(t(`${menu.nama.id} dihapus.`, `${menu.nama.en} deleted.`));
      },
    });

  return (
    <>
      <CariSaring
        t={t}
        petunjuk={t("Cari menu", "Search menu")}
        cari={cari}
        setCari={setCari}
        daftar={[...grupKategori(t, bahasa, toko.menu, saring, setSaring), grup(t("Ketersediaan", "Availability"), pilihanSedia, sedia, setSedia)]}
        hasil={t(`Tampilkan ${daftar.length} menu`, `Show ${daftar.length} ${daftar.length === 1 ? "item" : "items"}`)}
        tambah={<TombolTambah ref={tombolTambah} label={t("Tambah menu", "Add item")} teks={t("Menu", "Item")} buka={() => mulai("baru")} />}
      />
      <p className="redup" role="status">{kabar}</p>
      {daftar.length === 0 && (
        <p className="redup">
          {toko.menu.length
            ? tidakCocok(t, cari, saring.kategori !== "semua" || sedia !== "semua", t("menu", "items"))
            : t("Belum ada menu. Tambahkan menu pertama.", "No items yet. Add the first one.")}
        </p>
      )}
      <ul className="daftar">
        {daftar.map((m) => (
          <li key={m.kode}>
            <button type="button" className="barisMenu" aria-haspopup="dialog" data-habis={habis(m)} onClick={(e) => mulai(m.kode, e.currentTarget)}>
              <FotoMenu menu={m} ukuran={56} />
              <span className="utamaBaris">
                <strong>{m.nama[bahasa]}</strong>
                <span>{rupiah(m.harga)}</span>
              </span>
              {habis(m) && <span className="status">{t("Habis", "Sold out")}</span>}
              <CaretRightIcon size={18} weight="bold" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {(buka === "baru" || dipilih) && (
        <LembarMenu key={buka} t={t} bahasa={bahasa} menu={dipilih} habis={dipilih ? habis(dipilih) : false} simpan={simpan} hapus={() => hapus(dipilih!)} tutup={() => selesai()} />
      )}
      {yakin && <Konfirmasi t={t} yakin={yakin} tutup={() => setYakin(null)} />}
    </>
  );
}

const adminTerakhir = (daftar: Akun[], akun: Akun) =>
  akun.peran === "admin" && akun.aktif && !daftar.some((a) => a.kode !== akun.kode && a.peran === "admin" && a.aktif);

type PropsLembarAkun = { t: T; bahasa: Bahasa; daftar: Akun[]; akun?: Akun; simpan: (akun: Akun) => void; tutup: () => void };

function LembarAkun({ t, bahasa, daftar, akun, simpan, tutup }: PropsLembarAkun) {
  const [nama, setNama] = useState(akun?.nama ?? "");
  const [pengguna, setPengguna] = useState(akun?.pengguna ?? "");
  const [peran, setPeran] = useState<Peran | "">(akun?.peran ?? "");
  const [status, setStatus] = useState<"aktif" | "mati">(akun && !akun.aktif ? "mati" : "aktif");
  const [dicoba, setDicoba] = useState(false);
  const [yakin, setYakin] = useState<Yakin | null>(null);
  const [diatur, setDiatur] = useState(false);
  const idAlasan = useId();

  const terkunci = akun ? adminTerakhir(daftar, akun) : false;
  const kunciNama = pengguna.trim().toLowerCase();
  const galat = {
    nama: nama.trim() ? undefined : t("Nama wajib diisi.", "Enter a name."),
    pengguna: !kunciNama
      ? t("Nama pengguna wajib diisi.", "Enter a username.")
      : daftar.some((a) => a.kode !== akun?.kode && a.pengguna.toLowerCase() === kunciNama)
        ? t(`Nama pengguna "${kunciNama}" sudah dipakai. Pilih yang lain.`, `Username "${kunciNama}" is taken. Choose another.`)
        : undefined,
    peran: peran ? undefined : t("Pilih peran.", "Choose a role."),
  };
  const tampil: Partial<typeof galat> = dicoba ? galat : {};

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setDicoba(true);
    if (!peran || Object.values(galat).some(Boolean)) {
      fokusGalat(e.currentTarget);
      return;
    }
    simpan({ kode: akun?.kode ?? crypto.randomUUID(), nama: nama.trim(), pengguna: kunciNama, peran, aktif: status === "aktif" });
  }

  return (
    <>
      <Lembar judul={akun ? t("Ubah akun", "Edit account") : t("Tambah akun", "Add account")} tutup={tutup} tutupLabel={t("Batal", "Cancel")}>
        <form className="formAdmin" noValidate onSubmit={kirim}>
          <Isian label={t("Nama", "Name")} autoComplete="off" value={nama} onChange={(e) => setNama(e.target.value)} galat={tampil.nama} />
          <Isian label={t("Nama pengguna", "Username")} autoComplete="off" autoCapitalize="none" spellCheck={false} value={pengguna} onChange={(e) => setPengguna(e.target.value)} galat={tampil.pengguna} />
          <Pilihan
            judul={t("Peran", "Role")}
            opsi={(Object.keys(PERAN_AKUN) as Peran[]).map((k) => [k, PERAN_AKUN[k][bahasa]] as const)}
            nilai={peran}
            pilih={setPeran}
            galat={tampil.peran}
            terkunci={terkunci}
            alasan={terkunci ? idAlasan : undefined}
          />
          <Pilihan judul="Status" opsi={[["aktif", t("Aktif", "Active")], ["mati", t("Nonaktif", "Inactive")]]} nilai={status} pilih={setStatus} terkunci={terkunci} alasan={terkunci ? idAlasan : undefined} />
          {terkunci && (
            <p id={idAlasan} className="alasan">
              {t("Ini satu-satunya admin aktif, jadi peran dan statusnya tidak bisa diubah. Aktifkan admin lain lebih dulu.", "This is the only active admin, so role and status are locked. Activate another admin first.")}
            </p>
          )}
          {akun ? (
            <div className="sandi">
              <button
                type="button"
                className="garis"
                onClick={() =>
                  setYakin({
                    judul: t("Atur ulang sandi?", "Reset password?"),
                    isi: t(`Untuk ${akun.nama}. Ini tiruan: tidak ada sandi yang dibuat, dikirim, atau disimpan.`, `For ${akun.nama}. This is a mock-up: no password is created, sent or stored.`),
                    tombol: t("Ya, atur ulang", "Yes, reset"),
                    jalankan: () => setDiatur(true),
                  })
                }
              >
                {t("Atur ulang sandi", "Reset password")}
              </button>
              <p role="status">{diatur && t("Atur ulang sandi disimulasikan. Sandi tidak berubah.", "Password reset simulated. Nothing changed.")}</p>
            </div>
          ) : (
            <p className="redup">{t("Contoh ini tidak meminta atau menyimpan kata sandi.", "This sample never asks for or stores passwords.")}</p>
          )}
          <div className="simpan">
            <button className="utama">{akun ? t("Simpan perubahan", "Save changes") : t("Tambah akun", "Add account")}</button>
          </div>
        </form>
      </Lembar>
      {yakin && <Konfirmasi t={t} yakin={yakin} tutup={() => setYakin(null)} />}
    </>
  );
}

function KelolaAkun({ t, bahasa, toko }: Props) {
  const [peran, setPeran] = useState<"semua" | Peran>("semua");
  const [status, setStatus] = useState<"semua" | "aktif" | "mati">("semua");
  const [cari, setCari] = useState("");
  const { buka, kabar, tombolTambah, mulai, selesai } = useLembarDaftar();

  const daftar = toko.akun.filter(
    (a) => (peran === "semua" || a.peran === peran) && (status === "semua" || a.aktif === (status === "aktif")) && mengandung([a.nama, a.pengguna], cari),
  );
  const dipilih = toko.akun.find((a) => a.kode === buka);
  const pilihanPeran: [typeof peran, string, number?][] = [
    ["semua", t("Semua", "All")],
    ...(Object.keys(PERAN_AKUN) as Peran[]).map((k): [Peran, string, number] => [k, PERAN_AKUN[k][bahasa], toko.akun.filter((a) => a.peran === k).length]),
  ];
  const pilihanStatus: [typeof status, string, number?][] = [
    ["semua", t("Semua", "All")],
    ["aktif", t("Aktif", "Active"), toko.akun.filter((a) => a.aktif).length],
    ["mati", t("Nonaktif", "Inactive"), toko.akun.filter((a) => !a.aktif).length],
  ];

  return (
    <>
      <CariSaring
        t={t}
        petunjuk={t("Cari nama", "Search name")}
        cari={cari}
        setCari={setCari}
        daftar={[grup(t("Peran", "Role"), pilihanPeran, peran, setPeran), grup("Status", pilihanStatus, status, setStatus)]}
        hasil={t(`Tampilkan ${daftar.length} akun`, `Show ${daftar.length} ${daftar.length === 1 ? "account" : "accounts"}`)}
        tambah={<TombolTambah ref={tombolTambah} label={t("Tambah akun", "Add account")} teks={t("Akun", "Account")} buka={() => mulai("baru")} />}
      />
      <p className="redup" role="status">{kabar}</p>
      {daftar.length === 0 && <p className="redup">{tidakCocok(t, cari, peran !== "semua" || status !== "semua", t("akun", "accounts"))}</p>}
      <ul className="daftar">
        {daftar.map((a) => (
          <li key={a.kode}>
            <button type="button" aria-haspopup="dialog" onClick={(e) => mulai(a.kode, e.currentTarget)}>
              <span className="utamaBaris">
                <strong>{a.nama}</strong>
                <small>{a.pengguna}</small>
              </span>
              <span>{PERAN_AKUN[a.peran][bahasa]}</span>
              <span className="status" data-status={a.aktif ? undefined : "mati"}>{a.aktif ? t("Aktif", "Active") : t("Nonaktif", "Inactive")}</span>
              <CaretRightIcon size={18} weight="bold" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {(buka === "baru" || dipilih) && (
        <LembarAkun
          key={buka}
          t={t}
          bahasa={bahasa}
          daftar={toko.akun}
          akun={dipilih}
          simpan={(akun) => { toko.simpanAkun(akun); selesai(t(`Akun ${akun.nama} disimpan.`, `${akun.nama}'s account saved.`)); }}
          tutup={() => selesai()}
        />
      )}
    </>
  );
}

export function Admin({ t, bahasa, toko }: Props) {
  const [tab, setTab] = useState<"laporan" | "menu" | "akun">("laporan");
  const daftarTab = [
    ["laporan", t("Laporan", "Reports"), Laporan, ChartBarIcon],
    ["menu", "Menu", KelolaMenu, ForkKnifeIcon],
    ["akun", t("Akun", "Accounts"), KelolaAkun, UsersIcon],
  ] as const;

  return (
    <div className="admin">
      <h1>Admin</h1>
      <div className="tataAdmin">
        <nav className="tabAtas menuAdmin" aria-label={t("Menu admin", "Admin menu")}>
          {daftarTab.map(([kode, teks, , Ikon]) => (
            <button key={kode} type="button" aria-current={tab === kode ? "page" : undefined} onClick={() => setTab(kode)}>
              <Ikon size={22} weight="bold" aria-hidden />
              {teks}
            </button>
          ))}
        </nav>
        <div>
          {daftarTab.map(([kode, teks, Isi]) => (
            <section key={kode} hidden={tab !== kode} aria-label={teks}>
              <Isi t={t} bahasa={bahasa} toko={toko} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
