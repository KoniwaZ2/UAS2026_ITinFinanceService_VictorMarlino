"use client";

import { BasketIcon, BellRingingIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { kirimPesanan, panggilPelayan } from "@/src/app/meja/aksi";
import { Peringatan } from "@/src/components/Formulir";
import Lembar from "@/src/components/Lembar";
import { beriTahu } from "@/src/components/Notifikasi";
import PilihBahasa from "@/src/components/PilihBahasa";
import { useBahasa } from "@/src/lib/bahasa";
import { mengandung, rupiah } from "@/src/lib/format";
import { useGeser } from "@/src/lib/gerak";
import { BATAS } from "@/src/lib/konstanta";
import { PESAN_GALAT } from "@/src/lib/pesanGalat";
import type { Jalur, MenuPelanggan, Panggilan } from "@/src/lib/tipe";
import { useAksi } from "@/src/lib/useAksi";
import BarisAkun from "./BarisAkun";
import { type DataPesan, type Isi, namaMenu, porsiDari, totalDari } from "./bersama";
import DaftarMenu from "./DaftarMenu";
import FormGabung from "./FormGabung";
import KartuInfo from "./KartuInfo";
import Keranjang, { type AksiKeranjang } from "./Keranjang";
import LayarBayar from "./LayarBayar";
import LayarPesanan from "./LayarPesanan";
import { GambarHeader } from "./Merek";
import Saring, { lolos, posisiSaring, type Saringan, SEMUA } from "./Saring";
import { useKeranjang } from "./useKeranjang";
import { keLangkah, keMenu, useLangkah } from "./useLangkah";

const PANGGILAN: Record<Panggilan, [id: string, en: string]> = {
  bantuan: ["Minta bantuan", "Need help"],
  tambah: ["Tambah pesanan", "Order more"],
  bill: ["Minta bill", "Ask for the bill"],
};

export default function Pesan({ data, jalur, namaAkun }: { data: DataPesan; jalur: Jalur; namaAkun: string | null }) {
  const { bahasa, t } = useBahasa();
  const { keranjang, catatan, setKeranjang, setCatatan } = useKeranjang(
    `keranjang:${jalur.jenis}:${jalur.kode}`,
    data.keadaan === "bergabung",
  );
  const [saring, setSaring] = useState<Saringan>(SEMUA);
  const [cari, setCari] = useState("");
  const [bukaCari, setBukaCari] = useState(false);
  const [lembar, setLembar] = useState<"pelayan" | "kirim" | null>(null);
  const [sunting, setSunting] = useState<{ kode: string; teks: string } | null>(null);
  const kirimAksi = useAksi();
  const panggilAksi = useAksi();
  const kolomCari = useRef<HTMLInputElement>(null);
  const judul = useRef<HTMLHeadingElement>(null);
  const posisiMenu = useRef(0);
  const langkah = useLangkah();

  const gabung = data.keadaan === "bergabung" ? data : null;
  const dinein = jalur.jenis === "dine_in";
  const layar = gabung ? langkah : "menu";
  // Tombol keranjang melayang tidak ikut digeser: transform pada induknya memindahkan elemen fixed.
  useGeser(["menu", "pesanan", "bayar"].indexOf(layar), ".aplikasi.pelanggan :is(.layarLanjut, .layarMenu > :not(.melayang))");
  useGeser(posisiSaring(saring), ".aplikasi.pelanggan .daftarMenu");
  // Satu QR bawa pulang hanya untuk satu pesanan.
  const takBisaPesan = !dinein && Boolean(gabung?.pesanan.length);

  const isi: Isi[] = keranjang.map((b) => {
    const m = data.menu.find((x) => x.kode === b.kode);
    return { ...b, harga: m?.harga ?? b.harga, habis: !m || m.habis };
  });
  const porsi = porsiDari(isi);
  const total = totalDari(isi);
  const bisaKirim = porsi > 0 && !takBisaPesan && !isi.some((b) => b.habis) && !kirimAksi.sibuk;
  const disunting = isi.find((b) => b.kode === sunting?.kode);
  const penuhBaris = keranjang.length >= BATAS.barisPesanan;

  const cocok = data.menu.filter((m) => lolos(m, saring) && mengandung([namaMenu(m, bahasa)], cari));

  useLayoutEffect(() => {
    if (layar === "menu") {
      window.scrollTo(0, posisiMenu.current);
      return;
    }
    window.scrollTo(0, 0);
    judul.current?.focus({ preventScroll: true });
  }, [layar]);

  // Pembayaran dikenali dari pesanan yang baru berubah menjadi lunas.
  const nomorLunas = gabung ? gabung.pesanan.filter((p) => p.lunas).map((p) => p.nomor).join(",") : null;
  const [lunasLalu, setLunasLalu] = useState(nomorLunas);
  const [bayaran, setBayaran] = useState<{ jumlah: number } | null>(null);
  if (lunasLalu !== nomorLunas) {
    setLunasLalu(nomorLunas);
    const lama = lunasLalu?.split(",");
    const jumlah = lama ? (gabung?.pesanan.filter((p) => p.lunas && !lama.includes(String(p.nomor))).reduce((n, p) => n + p.total, 0) ?? 0) : 0;
    if (jumlah > 0) setBayaran({ jumlah });
  }

  useEffect(() => {
    if (!bayaran) return;
    posisiMenu.current = 0;
    beriTahu(
      dinein
        ? { id: "Pembayaran berhasil. Terima kasih.", en: "Payment successful. Thank you." }
        : { id: "Pesanan berhasil dikirim ke dapur, mohon menunggu", en: "Order sent to the kitchen, please wait" },
    );
  }, [bayaran, dinein]);

  // Lembar tidak ikut terbawa saat tombol kembali peramban dipakai.
  const [layarLalu, setLayarLalu] = useState(layar);
  if (layarLalu !== layar) {
    setLayarLalu(layar);
    setLembar(null);
    setSunting(null);
    setBayaran(null);
  }

  function buka(tujuan: "pesanan" | "bayar") {
    posisiMenu.current = window.scrollY;
    keLangkah(tujuan);
  }

  function ubah(m: Pick<MenuPelanggan, "kode" | "nama_id" | "nama_en" | "harga">, selisih: number) {
    kirimAksi.setGalat(null);
    setKeranjang((lama) => {
      const ada = lama.find((b) => b.kode === m.kode);
      if (!ada) {
        if (selisih < 1 || lama.length >= BATAS.barisPesanan) return lama;
        const { kode, nama_id, nama_en, harga } = m;
        return [...lama, { kode, nama_id, nama_en, harga, jumlah: selisih, catatan: "" }];
      }
      const jumlah = Math.min(ada.jumlah + selisih, BATAS.jumlahItem);
      return jumlah < 1 ? lama.filter((b) => b !== ada) : lama.map((b) => (b === ada ? { ...b, jumlah } : b));
    });
  }

  const aksiKeranjang: AksiKeranjang = {
    ubah,
    sunting: (kode) => setSunting({ kode, teks: keranjang.find((b) => b.kode === kode)?.catatan ?? "" }),
    buangHabis: () => {
      const habis = new Set(isi.filter((b) => b.habis).map((b) => b.kode));
      kirimAksi.setGalat(null);
      setKeranjang((lama) => lama.filter((b) => !habis.has(b.kode)));
    },
    catatan,
    setCatatan,
  };

  function simpanCatatan(e: React.FormEvent) {
    e.preventDefault();
    setKeranjang((lama) => lama.map((b) => (b.kode === sunting?.kode ? { ...b, catatan: sunting.teks.trim() } : b)));
    setSunting(null);
  }

  function kirim() {
    if (!bisaKirim) return;
    kirimAksi.jalankan(
      () =>
        kirimPesanan(jalur, {
          item: isi.map((b) => ({ kode: b.kode, jumlah: b.jumlah, catatan: b.catatan || undefined })),
          catatan: catatan.trim() || undefined,
        }),
      () => {
        setKeranjang([]);
        setCatatan("");
        setLembar(null);
        posisiMenu.current = 0;
        if (window.location.hash) keMenu();
        else window.scrollTo(0, 0);
        beriTahu(
          dinein
            ? { id: "Pesanan berhasil dikirim ke dapur, mohon menunggu", en: "Order sent to the kitchen, please wait" }
            : { id: "Pesanan tersimpan. Bayar agar dikirim ke dapur", en: "Order saved. Pay to send it to the kitchen" },
        );
      },
    );
  }

  const panggil = (alasan: Panggilan) =>
    panggilAksi.jalankan(
      () => panggilPelayan(jalur, alasan),
      () => {
        setLembar(null);
        beriTahu({ id: "Pelayan sudah dipanggil.", en: "A waiter has been called." });
      },
    );

  function keCari() {
    flushSync(() => setBukaCari(true));
    kolomCari.current?.focus({ preventScroll: true });
    const halus = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    kolomCari.current?.closest(".lengket")?.scrollIntoView({ behavior: halus ? "smooth" : "auto" });
  }

  const tombolKirim = () => {
    kirimAksi.setGalat(null);
    setLembar("kirim");
  };

  const lembarBersama = (
    <>
      {sunting && disunting && (
        <Lembar judul={namaMenu(disunting, bahasa)} tutup={() => setSunting(null)} tutupLabel={t("Batal", "Cancel")}>
          <form className="formulir" onSubmit={simpanCatatan}>
            <div className="isian">
              <label htmlFor="catatanItem">{t("Catatan untuk item ini", "Note for this item")}</label>
              <input
                id="catatanItem"
                data-fokus
                maxLength={BATAS.catatanItem}
                value={sunting.teks}
                placeholder={t("Contoh: sambal dipisah", "Example: sambal on the side")}
                onChange={(e) => setSunting({ kode: sunting.kode, teks: e.target.value })}
              />
            </div>
            <button type="submit" className="utama">{t("Simpan catatan", "Save note")}</button>
          </form>
        </Lembar>
      )}

      {lembar === "kirim" && porsi > 0 && (
        <Lembar
          judul={t("Kirim pesanan sekarang?", "Send the order now?")}
          tutup={kirimAksi.sibuk ? undefined : () => setLembar(null)}
          tutupLabel={t("Periksa lagi", "Check again")}
        >
          <p>
            {dinein
              ? t(`${porsi} porsi akan masuk dapur dan tidak bisa diubah.`, `${porsi} ${porsi === 1 ? "item" : "items"} will go to the kitchen and cannot be changed.`)
              : t(
                  `${porsi} porsi akan disimpan dan tidak bisa diubah. Pesanan masuk dapur setelah lunas.`,
                  `${porsi} ${porsi === 1 ? "item" : "items"} will be saved and cannot be changed. The order reaches the kitchen once it is paid.`,
                )}
          </p>
          <p className="totalLembar"><span>Total</span><strong>{rupiah(total)}</strong></p>
          <Peringatan kode={kirimAksi.galat}>
            {kirimAksi.galat === "layanan_gagal" &&
              t(" Cek daftar pesanan sebelum mengirim ulang.", " Check the order list before sending again.")}
          </Peringatan>
          {isi.some((b) => b.habis) && <p>{t("Tutup lembar ini, lalu keluarkan menu yang habis.", "Close this panel, then remove the sold out item.")}</p>}
          <button type="button" className="utama" disabled={!bisaKirim} onClick={kirim}>
            {kirimAksi.sibuk ? t("Mengirim...", "Sending...") : t("Ya, kirim", "Yes, send")}
          </button>
        </Lembar>
      )}
    </>
  );

  if (gabung && layar === "pesanan") {
    return (
      <>
        <LayarPesanan
          data={gabung}
          jenis={jalur.jenis}
          judul={judul}
          isi={isi}
          aksi={aksiKeranjang}
          tambahSaran={(m) => ubah(m, 1)}
          takBisaPesan={takBisaPesan}
          bisaKirim={bisaKirim}
          kirim={tombolKirim}
        />
        {lembarBersama}
      </>
    );
  }

  if (gabung && layar === "bayar") return <LayarBayar data={gabung} jalur={jalur} judul={judul} berhasil={bayaran} />;

  const pesananBawa = takBisaPesan ? gabung?.pesanan[0] : undefined;

  return (
    <>
      <div className="kolom layarMenu" data-melayang={porsi > 0} data-panel={Boolean(gabung)}>
        <div className="badanMenu">
          <div className="spandukMenu">
            <GambarHeader />
            <div className="deret">
              <PilihBahasa ringkas />
              <button type="button" className="garis ikon tombolCari" aria-label={t("Cari menu", "Search the menu")} onClick={keCari}>
                <MagnifyingGlassIcon size={20} weight="bold" aria-hidden />
              </button>
              {dinein && gabung && (
                <button
                  type="button"
                  className="garis ikon lonceng"
                  aria-haspopup="dialog"
                  aria-label={gabung.panggilan ? t("Pelayan sudah dipanggil", "Waiter already called") : t("Panggil pelayan", "Call a waiter")}
                  disabled={Boolean(gabung.panggilan)}
                  onClick={() => {
                    panggilAksi.setGalat(null);
                    setLembar("pelayan");
                  }}
                >
                  <BellRingingIcon size={20} weight="bold" aria-hidden />
                  <span>{gabung.panggilan ? t("Dipanggil", "Called") : t("Panggil pelayan", "Call waiter")}</span>
                </button>
              )}
            </div>
          </div>

          <KartuInfo data={data} jenis={jalur.jenis} bukaPesanan={() => buka("pesanan")} />

          {pesananBawa ? (
            <div className="kodeAmbil">
              <p>{t("Kode ambil", "Pick up code")}</p>
              <p className="kodeBesar">{data.kodeAmbil}</p>
              <p>
                {pesananBawa.lunas
                  ? t("Sudah lunas. Tunggu pesanan Anda dipanggil.", "Paid. Wait for your order to be called.")
                  : t(
                      `Bayar ${rupiah(gabung!.tagihan)} agar pesanan dikirim ke dapur.`,
                      `Pay ${rupiah(gabung!.tagihan)} to send your order to the kitchen.`,
                    )}
              </p>
              <div className="aksiKode">
                {!pesananBawa.lunas && (
                  <button type="button" className="utama" onClick={() => buka("bayar")}>
                    {gabung!.qris ? t("Lihat QR pembayaran", "View payment QR") : t("Bayar sekarang", "Pay now")}
                  </button>
                )}
                <button type="button" className="garis" onClick={() => buka("pesanan")}>{t("Lihat pesanan", "View order")}</button>
              </div>
            </div>
          ) : (
            <div className="barisMeja">
              <p className="nomorMeja">
                {dinein
                  ? t(`Nomor meja: ${data.meja}`, `Table number: ${data.meja}`)
                  : t(`Kode bawa pulang: ${data.kodeAmbil}`, `Take away code: ${data.kodeAmbil}`)}
              </p>
              <BarisAkun jalur={jalur} nama={namaAkun} />
            </div>
          )}

          {pesananBawa && <BarisAkun jalur={jalur} nama={namaAkun} />}

          <div className="tataMenu">
            <div className="lengket" data-cari={bukaCari || cari !== ""}>
              <div className="barisCari">
                <label className="kotakCari">
                  <MagnifyingGlassIcon size={20} weight="bold" aria-hidden />
                  <input
                    ref={kolomCari}
                    type="search"
                    value={cari}
                    placeholder={t("Cari menu", "Search the menu")}
                    aria-label={t("Cari menu", "Search the menu")}
                    onChange={(e) => setCari(e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="garis bulat tutupCari"
                  aria-label={t("Tutup pencarian", "Close search")}
                  onClick={() => {
                    setBukaCari(false);
                    setCari("");
                  }}
                >
                  <XIcon size={20} weight="bold" aria-hidden />
                </button>
              </div>
              <Saring nilai={saring} pilih={setSaring} />
            </div>

            <main id="isi" className="daftarMenu">
              {takBisaPesan && <p className="alasan">{PESAN_GALAT.take_away_satu_pesanan[bahasa]}</p>}
              {penuhBaris && <p className="alasan">{PESAN_GALAT.pesanan_terlalu_banyak[bahasa]}</p>}
              {data.menu.length === 0 ? (
                <p className="redup kosong">{t("Menu belum tersedia. Tanya pelayan.", "The menu is not available yet. Ask a waiter.")}</p>
              ) : cocok.length === 0 ? (
                <p className="redup kosong">{t("Menu tidak ditemukan. Coba kata lain atau pilih Semua.", "No match. Try another word or choose All.")}</p>
              ) : (
                <DaftarMenu
                  menu={cocok}
                  jumlah={(kode) => keranjang.find((b) => b.kode === kode)?.jumlah ?? 0}
                  ubah={ubah}
                  tertahan={penuhBaris}
                  takBisaPesan={takBisaPesan}
                />
              )}
            </main>
          </div>
        </div>

        {gabung && (
          <aside className="panelKeranjang" aria-label={t("Keranjang", "Cart")}>
            <h2>{t("Pesanan Anda", "Your order")}{porsi > 0 && ` (${porsi})`}</h2>
            <div className="gulirKeranjang">
              {takBisaPesan ? (
                <p className="redup isiBlok">{t("Pesanan sudah tersimpan.", "Your order is saved.")}</p>
              ) : (
                <Keranjang isi={isi} aksi={aksiKeranjang} />
              )}
            </div>
            <div className="kakiKeranjang">
              {porsi > 0 && !takBisaPesan && (
                <>
                  <p className="totalLembar"><span>Total</span><strong>{rupiah(total)}</strong></p>
                  <button type="button" className="utama" disabled={!bisaKirim} aria-haspopup="dialog" onClick={tombolKirim}>
                    {dinein ? t("Kirim ke dapur", "Send to kitchen") : t("Kirim pesanan", "Send order")}
                  </button>
                </>
              )}
              <div className="aksiLembar">
                <button type="button" className="garis" onClick={() => buka("pesanan")}>
                  {dinein ? t("Pesanan meja", "Table orders") : t("Pesanan", "Orders")} ({gabung.pesanan.length})
                </button>
                <button type="button" className="garis" disabled={gabung.tagihan === 0} onClick={() => buka("bayar")}>
                  {t("Bayar", "Pay")} {gabung.tagihan > 0 && rupiah(gabung.tagihan)}
                </button>
              </div>
            </div>
          </aside>
        )}

        {porsi > 0 && !takBisaPesan && (
          <div className="melayang">
            <button type="button" className="keranjang" aria-label={t(`Keranjang, ${porsi} item`, `Cart, ${porsi} items`)} onClick={() => buka("pesanan")}>
              <BasketIcon size={26} weight="bold" aria-hidden />
              <b>{porsi}</b>
            </button>
            <button type="button" className="utama bilah" onClick={() => buka("pesanan")}>
              <span><small>Total</small>{rupiah(total)}</span>
              <span>{t("Lihat pesanan", "Check out")} ({porsi})</span>
            </button>
          </div>
        )}
      </div>

      {(data.keadaan === "belum_gabung" || data.keadaan === "penuh") && (
        <Lembar key={data.keadaan} judul={data.keadaan === "penuh" ? t("Meja penuh", "Table full") : t("Selamat datang", "Welcome")}>
          {data.keadaan === "penuh" ? (
            <p role="alert">
              {t(
                `Meja ini sudah penuh (${data.terisi} dari ${data.pax} orang). Hubungi pelayan untuk menambah jumlah orang.`,
                `This table is full (${data.terisi} of ${data.pax}). Ask a waiter to raise the party size.`,
              )}
            </p>
          ) : (
            <FormGabung jalur={jalur} pax={data.pax} namaAkun={namaAkun} />
          )}
          <PilihBahasa />
        </Lembar>
      )}

      {lembar === "pelayan" && gabung && (
        <Lembar judul={t("Panggil pelayan", "Call a waiter")} tutup={() => setLembar(null)} tutupLabel={t("Batal", "Cancel")}>
          {(Object.keys(PANGGILAN) as Panggilan[]).map((k) => (
            <button key={k} type="button" className="garis" disabled={panggilAksi.sibuk} onClick={() => panggil(k)}>
              {t(...PANGGILAN[k])}
            </button>
          ))}
          <Peringatan kode={panggilAksi.galat} />
        </Lembar>
      )}

      {lembarBersama}
    </>
  );
}
