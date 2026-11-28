"use client";

import Image from "next/image";
import { ArrowLeftIcon, BasketIcon, BellRingingIcon, CaretDownIcon, CaretUpIcon, CashRegisterIcon, CheckCircleIcon, CreditCardIcon, GlobeIcon, MagnifyingGlassIcon, MinusIcon, MoneyIcon, NotePencilIcon, PencilSimpleIcon, PlusCircleIcon, PlusIcon, QrCodeIcon, XIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type Baris, type Bahasa, type Kategori, type Menu, type T, KATEGORI, ALAMAT, MEJA_PELANGGAN, MENU_AWAL, rupiah, total } from "./data";
import fotoResto from "./_aset/foto-resto.jpg";
import Lembar from "./Lembar";
import Filter, { type Saring, SEMUA, lolos } from "./Filter";
import type { Toko } from "./toko";

type Props = { t: T; bahasa: Bahasa; toko: Toko };
type Layar = "menu" | "pesanan" | "bayar";

const TAMU_LAIN = ["Sari", "Bagas", "Wulan", "Rizky", "Mega", "Tono", "Ayu"];
const STATUS = {
  baru: ["Diterima dapur", "Received"],
  dimasak: ["Sedang dimasak", "Cooking"],
  siap: ["Siap", "Ready"],
  diantar: ["Sudah diantar", "Served"],
} as const;

function Jumlah({ t, nilai, kurang, tambah, penuh }: { t: T; nilai: number; kurang: () => void; tambah: () => void; penuh?: boolean }) {
  return (
    <div className="jumlah">
      <button aria-label={t("Kurangi", "Remove one")} onClick={kurang}><MinusIcon size={18} weight="bold" aria-hidden /></button>
      <span>{nilai}</span>
      <button aria-label={t("Tambah satu", "Add one")} disabled={penuh} onClick={tambah}><PlusIcon size={18} weight="bold" aria-hidden /></button>
    </div>
  );
}

export default function Pelanggan({ t, bahasa, toko, tampil, gantiBahasa }: Props & { tampil: boolean; gantiBahasa: () => void }) {
  const [mode, setMode] = useState<"dinein" | "takeaway">("dinein");
  const [nama, setNama] = useState("");
  const [namaMeja, setNamaMeja] = useState<string | null>(null);
  const [namaBawa, setNamaBawa] = useState<string | null>(null);
  const [nomorBawa, setNomorBawa] = useState(0);
  const [layar, setLayar] = useState<Layar>("menu");
  const [memuat, setMemuat] = useState(false);
  const [keranjang, setKeranjang] = useState<Baris[]>([]);
  const [catatan, setCatatan] = useState("");
  const [sunting, setSunting] = useState<string | null>(null);
  const [kategori, setKategori] = useState<Saring>(SEMUA);
  const [cari, setCari] = useState("");
  const [bukaCari, setBukaCari] = useState(false);
  const kolomCari = useRef<HTMLInputElement>(null);
  const [metode, setMetode] = useState<"online" | "kasir">("online");
  const [caraKasir, setCaraKasir] = useState<"tunai" | "kartu">("tunai");
  const [bukaRincian, setBukaRincian] = useState(false);
  const [lembar, setLembar] = useState<"masuk" | "pelayan" | "kirim" | "qris" | null>(null);

  const meja = toko.meja.find((m) => m.no === MEJA_PELANGGAN)!;
  const dinein = mode === "dinein";
  const saya = dinein ? namaMeja : namaBawa;
  const kodeBawa = `TA-${String(nomorBawa).padStart(3, "0")}`;
  const masuk = saya !== null && (!dinein || meja.tamu.includes(saya));
  const pesananSaya = toko.pesanan.filter((p) =>
    dinein ? p.meja === MEJA_PELANGGAN : p.kode === kodeBawa,
  );
  const tagihan = pesananSaya.filter((p) => !p.lunas).reduce((n, p) => n + total(p.baris), 0);
  const takTersedia = (kode: string) => toko.habis.includes(kode) || !toko.menu.some((m) => m.kode === kode);
  const adaHabis = keranjang.some((b) => takTersedia(b.kode));
  const porsi = keranjang.reduce((n, b) => n + b.jumlah, 0);
  const cocok = toko.menu.filter((m) => m.nama[bahasa].toLowerCase().includes(cari.trim().toLowerCase()));
  const bagian = (Object.keys(KATEGORI) as Kategori[])
    .map((k) => ({ k, isi: cocok.filter((m) => m.kategori === k && lolos(m, kategori)) }))
    .filter((x) => x.isi.length > 0);
  const penuh = meja.tamu.length >= meja.pax;

  function scan(modeBaru: "dinein" | "takeaway") {
    setMode(modeBaru);
    if (modeBaru === "takeaway") {
      setNomorBawa((n) => n + 1);
      setNamaBawa(null);
    }
    setNama("");
    setKeranjang([]);
    setCatatan("");
    setLembar(null);
    setLayar("menu");
  }

  function mulai(e: React.FormEvent) {
    e.preventDefault();
    const bersih = nama.trim();
    if (!bersih || (dinein && penuh)) return;
    if (dinein) {
      toko.ubahMeja(MEJA_PELANGGAN, { tamu: [...meja.tamu, bersih] });
      setNamaMeja(bersih);
    } else {
      setNamaBawa(bersih);
    }
    setKeranjang([]);
    setLembar(null);
    setLayar("menu");
    setMemuat(true);
    setTimeout(() => setMemuat(false), 900);
  }

  function ubah(m: Menu, oleh: string, selisih: number) {
    setKeranjang((lama) => {
      const ada = lama.find((b) => b.kode === m.kode && b.oleh === oleh);
      if (!ada) return selisih > 0 ? [...lama, { kode: m.kode, nama: m.nama, harga: m.harga, jumlah: selisih, oleh }] : lama;
      return lama.map((b) => (b === ada ? { ...b, jumlah: b.jumlah + selisih } : b)).filter((b) => b.jumlah > 0);
    });
  }

  const catatItem = (kode: string, isi: string) =>
    setKeranjang((lama) => lama.map((b) => (b.kode === kode && b.oleh === saya ? { ...b, catatan: isi } : b)));
  const saran = toko.menu
    .filter((m) => m.sub !== "ayam" && !toko.habis.includes(m.kode) && !keranjang.some((b) => b.kode === m.kode))
    .slice(0, 5);
  const disunting = keranjang.find((b) => b.kode === sunting && b.oleh === saya);

  function gabung() {
    const baru = TAMU_LAIN.find((n) => !meja.tamu.includes(n) && n !== saya);
    if (!baru || penuh) return;
    toko.ubahMeja(MEJA_PELANGGAN, { tamu: [...meja.tamu, baru] });
    const pilihan = toko.menu.filter((m) => !toko.habis.includes(m.kode));
    if (pilihan.length) ubah(pilihan[meja.tamu.length % pilihan.length], baru, 1);
  }

  function kirim() {
    toko.kirimPesanan(dinein ? MEJA_PELANGGAN : null, saya!, keranjang, catatan.trim(), dinein ? undefined : kodeBawa);
    setKeranjang([]);
    setCatatan("");
    setLembar(null);
  }

  function keCari() {
    flushSync(() => setBukaCari(true));
    kolomCari.current?.focus({ preventScroll: true });
    const halus = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    kolomCari.current?.closest(".lengket")?.scrollIntoView({ behavior: halus ? "smooth" : "auto" });
  }

  function panggil(alasan: "bantuan" | "bill" | "tambah", caraBayar?: "tunai" | "kartu") {
    toko.ubahMeja(MEJA_PELANGGAN, { panggilan: alasan, caraBayar });
    setLembar(null);
  }

  const simulasi = (
    <div className="simulasi" role="group" aria-label={t("Simulasi scan QR", "Simulate a QR scan")}>
      <span>{t("Simulasi scan:", "Simulate scan:")}</span>
      <button className="garis" aria-pressed={dinein} onClick={() => scan("dinein")}>{t("QR meja 7", "Table 7 QR")}</button>
      <button className="garis" aria-pressed={!dinein} onClick={() => scan("takeaway")}>{t("QR bawa pulang baru", "New take away QR")}</button>
    </div>
  );

  const nomor = (
    <p className="nomorMeja">
      {dinein ? t(`Nomor meja: ${MEJA_PELANGGAN}`, `Table number: ${MEJA_PELANGGAN}`) : t(`Kode bawa pulang: ${kodeBawa}`, `Take away code: ${kodeBawa}`)}
    </p>
  );

  const formMasuk = dinein && penuh ? (
    <p role="alert">
      {t(`Meja ini sudah penuh (${meja.tamu.length} dari ${meja.pax} orang). Hubungi pelayan untuk menambah jumlah orang.`, `This table is full (${meja.tamu.length} of ${meja.pax}). Ask a waiter to raise the party size.`)}
    </p>
  ) : (
    <form className="form" onSubmit={mulai}>
      <label>
        {t("Nama panggilan", "Your name")}
        <input value={nama} onChange={(e) => setNama(e.target.value)} maxLength={20} required autoFocus />
        {dinein && <small>{t(`Paling banyak ${meja.pax} HP bisa bergabung ke meja ini, sesuai jumlah orang dari pelayan.`, `Up to ${meja.pax} ${meja.pax === 1 ? "phone" : "phones"} can join this table, as set by the waiter.`)}</small>}
      </label>
      <button className="utama">{t("Lihat menu", "See the menu")}</button>
    </form>
  );

  if (dinein && !meja.aktif) {
    return (
      <>
        {simulasi}
        <section className="hp polos">
          <h1>{t("Meja 7 belum aktif", "Table 7 is not active yet")}</h1>
          <p>{t("Minta pelayan mengaktifkan meja ini, lalu scan ulang QR.", "Ask a waiter to activate this table, then scan the QR again.")}</p>
        </section>
      </>
    );
  }

  if (!dinein && !masuk) {
    return (
      <>
        {simulasi}
        <section className="hp awal">
          <div className="spanduk">
            <button className="garis ikon" aria-label={t("Ganti ke bahasa Inggris", "Switch to Indonesian")} onClick={gantiBahasa}><GlobeIcon size={18} weight="bold" aria-hidden />{bahasa === "id" ? "EN" : "ID"}</button>
            <h1>Ayam Kremes Sedap</h1>
          </div>
          <div className="kartuResto">
            <div className="foto">
              <Image src={MENU_AWAL[0].foto!} alt="" fill sizes="56px" />
            </div>
            <div>
              <strong>Ayam Kremes Sedap</strong>
              <small>{ALAMAT}</small>
            </div>
          </div>
          {nomor}

          <h2>{t("Cara pesan", "How to order")}</h2>
          <ol className="langkah">
            <li><span>1</span>{t("Pesan", "Order")}</li>
            <li><span>2</span>{t("Bayar", "Pay")}</li>
            <li><span>3</span>{t("Ambil", "Pick up")}</li>
          </ol>
          <button className="utama mulai" onClick={() => setLembar("masuk")}>{t("Mulai pesan", "Start ordering")}</button>

          {lembar === "masuk" && (
            <Lembar judul={t("Bawa pulang", "Take away")} tutup={() => setLembar(null)} tutupLabel={t("Batal", "Cancel")}>
              {formMasuk}
            </Lembar>
          )}
        </section>
      </>
    );
  }

  const kepala = (judul: string, kembali: Layar) => (
    <div className="judulLayar">
      <button className="garis bulat" aria-label={t("Kembali", "Back")} onClick={() => setLayar(kembali)}><ArrowLeftIcon size={20} weight="bold" aria-hidden /></button>
      <h1>{judul}</h1>
    </div>
  );

  if (layar === "pesanan") {
    return (
      <>
      {simulasi}
      <section className="hp">
        {kepala(t("Pesanan", "Order"), "menu")}

        <p className="jenisPesanan">
          <span>{t("Jenis pesanan", "Order type")}</span>
          <strong>
            {dinein ? t(`Makan di sini, Meja ${MEJA_PELANGGAN}`, `Dine in, Table ${MEJA_PELANGGAN}`) : t(`Bawa pulang, ${kodeBawa}`, `Take away, ${kodeBawa}`)}
            <CheckCircleIcon size={20} weight="bold" aria-hidden />
          </strong>
        </p>

        {saran.length > 0 && (
          <>
            <h2 className="subjudul">{t("Cocok jadi teman makanmu", "Goes well with your meal")}</h2>
            <ul className="saran">
              {saran.map((m) => (
                <li key={m.kode}>
                  <div className="foto">{m.foto && <Image src={m.foto} alt="" fill sizes="64px" />}</div>
                  <div>
                    <span>{m.nama[bahasa]}</span>
                    <strong>{rupiah(m.harga)}</strong>
                  </div>
                  <button className="lingkar" aria-label={t(`Tambah ${m.nama.id}`, `Add ${m.nama.en}`)} onClick={() => ubah(m, saya!, 1)}>
                    <PlusCircleIcon size={28} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="judulItem">
          <h2>{t("Item pesanan", "Ordered items")} ({porsi})</h2>
          <button className="kecil" onClick={() => setLayar("menu")}>
            <PlusIcon size={16} weight="bold" aria-hidden />
            {t("Tambah item", "Add item")}
          </button>
        </div>

        {keranjang.length === 0 ? (
          <p className="redup isiBlok">{t("Belum ada isi. Tambahkan dari menu.", "Empty. Add something from the menu.")}</p>
        ) : (
          <ul className="item">
            {keranjang.map((b) => {
              const m = toko.menu.find((x) => x.kode === b.kode);
              const milikSaya = b.oleh === saya;
              return (
                <li key={b.kode + b.oleh}>
                  <div className="atas">
                    <strong>{b.nama[bahasa]}</strong>
                    {milikSaya && (
                      <button className="kecil netral" onClick={() => setSunting(b.kode)}>
                        <PencilSimpleIcon size={16} aria-hidden />
                        {t("Ubah", "Edit")}
                      </button>
                    )}
                  </div>
                  <small>
                    {t("Dipesan", "Ordered by")} {milikSaya ? t("Anda", "you") : b.oleh}
                    {takTersedia(b.kode) && <b> {t("Habis", "Sold out")}</b>}
                  </small>
                  <p className="catatanItem">
                    <NotePencilIcon size={16} aria-hidden />
                    {b.catatan || t("Belum ada catatan", "No notes yet")}
                  </p>
                  <div className="bawah">
                    <strong>{rupiah(b.harga * b.jumlah)}</strong>
                    {milikSaya && m ? (
                      <Jumlah t={t} nilai={b.jumlah} penuh={takTersedia(b.kode)} kurang={() => ubah(m, b.oleh, -1)} tambah={() => ubah(m, b.oleh, 1)} />
                    ) : (
                      <span>{b.jumlah}x</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {adaHabis && (
          <p role="alert" className="isiBlok">
            {t("Ada menu yang baru saja habis.", "Something just sold out.")}{" "}
            <button className="garis" onClick={() => setKeranjang(keranjang.filter((b) => !takTersedia(b.kode)))}>{t("Keluarkan", "Remove it")}</button>
          </p>
        )}

        {keranjang.length > 0 && (
          <label className="catatanLain">
            <NotePencilIcon size={20} aria-hidden />
            <input value={catatan} maxLength={120} aria-label={t("Catatan untuk dapur", "Note for the kitchen")} placeholder={t("Tambah catatan lain", "Add another note")} onChange={(e) => setCatatan(e.target.value)} />
          </label>
        )}

        {pesananSaya.length > 0 && (
          <div className="blok">
            <h2>{t("Pesanan terkirim", "Sent orders")}</h2>
            <ul className="rincian">
              {pesananSaya.map((p) => (
                <li key={p.no}>
                  <div>
                    <span>#{p.no}</span>
                    <small>{p.baris.map((b) => `${b.jumlah}x ${b.nama[bahasa]}`).join(", ")}</small>
                  </div>
                  <span className="status" data-status={p.status}>{t(STATUS[p.status][0], STATUS[p.status][1])}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rincianBayar">
          <h2>{t("Rincian pembayaran", "Payment details")}</h2>
          <dl className="angka">
            <dt>Subtotal <small>({porsi} item)</small></dt>
            <dd>{rupiah(total(keranjang))}</dd>
            {tagihan > 0 && (
              <>
                <dt>{t("Pesanan sebelumnya, belum dibayar", "Earlier orders, unpaid")}</dt>
                <dd>{rupiah(tagihan)}</dd>
              </>
            )}
            <dt className="jumlahAkhir">Total</dt>
            <dd className="jumlahAkhir">{rupiah(total(keranjang) + tagihan)}</dd>
          </dl>
        </div>

        <div className="panelBayar">
          {dinein && <p className="info1">{t("Pesanan satu meja digabung dalam satu bill.", "Orders from this table share one bill.")}</p>}
          <div>
            {keranjang.length > 0 ? (
              <>
                <p><small>{t("Total pesanan", "Order total")}</small><strong>{rupiah(total(keranjang))}</strong></p>
                <button className="utama" disabled={adaHabis} onClick={() => setLembar("kirim")}>{t("Kirim ke dapur", "Send to kitchen")}</button>
              </>
            ) : (
              <>
                <p><small>{t("Total bayar", "Total payment")}</small><strong>{rupiah(tagihan)}</strong></p>
                <button className="utama" disabled={tagihan === 0} onClick={() => setLayar("bayar")}>{t("Lanjut bayar", "Continue to payment")}</button>
              </>
            )}
          </div>
        </div>

        {disunting && (
          <Lembar judul={disunting.nama[bahasa]} tutup={() => setSunting(null)} tutupLabel={t("Tutup", "Close")}>
            <label className="catatanPesanan">
              {t("Catatan untuk item ini", "Note for this item")}
              <input autoFocus value={disunting.catatan ?? ""} maxLength={80} placeholder={t("Contoh: sambal dipisah", "Example: sambal on the side")} onChange={(e) => catatItem(disunting.kode, e.target.value)} />
            </label>
            <button className="utama" onClick={() => setSunting(null)}>{t("Simpan", "Save")}</button>
          </Lembar>
        )}

        {lembar === "kirim" && (
          <Lembar judul={t("Kirim pesanan sekarang?", "Send the order now?")} tutup={() => setLembar(null)} tutupLabel={t("Periksa lagi", "Check again")}>
            <p>{t(`${porsi} porsi akan masuk dapur dan tidak bisa diubah.`, `${porsi} items will go to the kitchen and cannot be changed.`)}</p>
            <button className="utama" onClick={kirim}>{t("Ya, kirim", "Yes, send")}</button>
          </Lembar>
        )}
      </section>
      </>
    );
  }

  if (layar === "bayar") {
    const sudahDipanggil = meja.panggilan === "bill" && meja.caraBayar === caraKasir;
    return (
      <>
      {simulasi}
      <section className="hp">
        {kepala(t("Pembayaran", "Payment"), "pesanan")}

        <div className="blok">
          <h2>{t("Anda memesan dari", "You ordered from")}</h2>
          <p>Ayam Kremes Sedap, {dinein ? t(`Meja ${MEJA_PELANGGAN}`, `Table ${MEJA_PELANGGAN}`) : kodeBawa}</p>
          <p className="redup">{ALAMAT}</p>
        </div>

        {tagihan === 0 ? (
          <p className="blok" role="status">{t("Sudah lunas. Terima kasih.", "Paid. Thank you.")}</p>
        ) : (
          <>
            <div className="blok">
              <h2>{t("Metode pembayaran", "Payment method")}</h2>
              <div className="metode">
                <button aria-pressed={metode === "online"} onClick={() => setMetode("online")}>
                  <span><QrCodeIcon size={24} aria-hidden /></span>
                  {t("Pembayaran online", "Online payment")}
                </button>
                <button aria-pressed={metode === "kasir"} onClick={() => setMetode("kasir")}>
                  <span><CashRegisterIcon size={24} aria-hidden /></span>
                  {t("Bayar di kasir", "Pay at cashier")}
                </button>
              </div>
            </div>

            <fieldset className="blok opsiBayar">
              <legend>{t("Selesaikan pembayaran", "Complete payment")}</legend>
              {metode === "online" ? (
                <label>
                  <QrCodeIcon size={24} aria-hidden />
                  QRIS
                  <input type="radio" name="cara" checked readOnly />
                </label>
              ) : (
                <>
                  <label>
                    <MoneyIcon size={24} aria-hidden />
                    {t("Tunai", "Cash")}
                    <input type="radio" name="cara" checked={caraKasir === "tunai"} onChange={() => setCaraKasir("tunai")} />
                  </label>
                  <label>
                    <CreditCardIcon size={24} aria-hidden />
                    {t("Kartu debit atau kredit", "Debit or credit card")}
                    <input type="radio" name="cara" checked={caraKasir === "kartu"} onChange={() => setCaraKasir("kartu")} />
                  </label>
                  <p className="redup">
                    {dinein
                      ? t("Pelayan akan datang ke meja Anda.", "A waiter will come to your table.")
                      : t(`Tunjukkan kode ${kodeBawa} di kasir.`, `Show code ${kodeBawa} at the counter.`)}
                  </p>
                  {dinein && sudahDipanggil && <p role="status"><strong>{t("Pelayan sudah dipanggil.", "A waiter has been called.")}</strong></p>}
                </>
              )}
            </fieldset>
          </>
        )}

        <div className="panelBayar">
          {bukaRincian && (
            <ul className="rincian" id="rincian-total">
              {pesananSaya.filter((p) => !p.lunas).flatMap((p) =>
                p.baris.map((b) => (
                  <li key={`${p.no}${b.kode}${b.oleh}`}>
                    <span>{b.jumlah}x {b.nama[bahasa]}</span>
                    <span>{rupiah(b.harga * b.jumlah)}</span>
                  </li>
                )),
              )}
            </ul>
          )}
          <div>
            <button className="totalBuka" aria-expanded={bukaRincian} aria-controls="rincian-total" onClick={() => setBukaRincian(!bukaRincian)}>
              <small>
                {t("Total bayar", "Payment total")}
                {bukaRincian ? <CaretDownIcon size={14} weight="bold" aria-hidden /> : <CaretUpIcon size={14} weight="bold" aria-hidden />}
              </small>
              <strong>{rupiah(tagihan)}</strong>
            </button>
            {metode === "online" ? (
              <button className="utama lebar" disabled={tagihan === 0} onClick={() => setLembar("qris")}>{t("Bayar", "Pay")}</button>
            ) : (
              dinein && (
                <button className="utama lebar" disabled={tagihan === 0 || sudahDipanggil} onClick={() => panggil("bill", caraKasir)}>
                  {t("Panggil pelayan", "Call waiter")}
                </button>
              )
            )}
          </div>
        </div>

        {lembar === "qris" && tagihan > 0 && (
          <Lembar judul="QRIS" tutup={() => setLembar(null)} tutupLabel={t("Batal", "Cancel")}>
            <div className="qris">
              <p>{t("Kode QRIS dari Midtrans akan tampil di sini.", "The Midtrans QRIS code will appear here.")}</p>
              <strong>{rupiah(tagihan)}</strong>
            </div>
            <button className="utama" onClick={() => { pesananSaya.forEach((p) => toko.ubahPesanan(p.no, { lunas: true })); setLembar(null); }}>
              {t("Simulasikan berhasil", "Simulate success")}
            </button>
          </Lembar>
        )}
      </section>
      </>
    );
  }

  return (
    <>
    {simulasi}
    <section className="hp">
      <div className="spanduk spandukMenu">
        <Image src={fotoResto} alt={t("Suasana ruang makan restoran", "Restaurant dining area")} fill sizes="(max-width: 480px) 100vw, 440px" loading="eager" />
        <div className="deret">
          <button className="garis ikon" aria-label={t("Cari menu", "Search the menu")} onClick={keCari}>
            <MagnifyingGlassIcon size={20} weight="bold" aria-hidden />
          </button>
          {dinein && (
            <button
              className="garis ikon"
              aria-label={meja.panggilan ? t("Pelayan sudah dipanggil", "Waiter already called") : t("Panggil pelayan", "Call a waiter")}
              disabled={Boolean(meja.panggilan)}
              onClick={() => setLembar("pelayan")}
            >
              <BellRingingIcon size={20} weight="bold" aria-hidden />
              {meja.panggilan && <span>{t("Dipanggil", "Called")}</span>}
            </button>
          )}
        </div>
      </div>

      <div className="info">
        <div className="infoJudul">
          <h1>Ayam Kremes Sedap</h1>
          <small>{ALAMAT}</small>
        </div>
        <div className="statistik">
          <p><small>{t("Tamu", "Guests")}</small><strong>{dinein ? `${meja.tamu.length}/${meja.pax}` : 1}</strong></p>
          <button onClick={() => setLayar("pesanan")}><small>{t("Pesanan", "Orders")}</small><strong>{pesananSaya.length}</strong></button>
          <p><small>{t("Tagihan", "Bill")}</small><strong>{rupiah(tagihan)}</strong></p>
        </div>
        {dinein && (
          <div className="barisKursi">
            <ul className="kursi" aria-label={t(`${meja.tamu.length} dari ${meja.pax} kursi terisi`, `${meja.tamu.length} of ${meja.pax} seats taken`)}>
              {Array.from({ length: meja.pax }, (_, i) => (
                <li key={i} data-isi={Boolean(meja.tamu[i])}>{meja.tamu[i] ?? t("Kosong", "Empty")}</li>
              ))}
            </ul>
            <button className="garis" onClick={gabung} disabled={penuh}>
              {penuh ? t("Meja penuh, HP lain ditolak", "Table full, new phones are refused") : t("Simulasikan HP lain bergabung", "Simulate another phone joining")}
            </button>
            {penuh && <p role="status">{t("Ada orang tambahan? Panggil pelayan untuk menambah jumlah orang.", "Someone else joining? Call a waiter to raise the party size.")}</p>}
          </div>
        )}
      </div>

      {nomor}

      <div className="lengket">
        {bukaCari && (
          <div className="barisCari">
            <input ref={kolomCari} type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder={t("Cari menu", "Search the menu")} aria-label={t("Cari menu", "Search the menu")} />
            <button className="garis bulat" aria-label={t("Tutup pencarian", "Close search")} onClick={() => { setBukaCari(false); setCari(""); }}><XIcon size={20} weight="bold" aria-hidden /></button>
          </div>
        )}
        <Filter t={t} bahasa={bahasa} nilai={kategori} pilih={setKategori} />
      </div>

      {memuat ? (
        <ul className="kisi" aria-busy="true" aria-label={t("Memuat menu", "Loading menu")}>
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="kartu">
              <div className="foto kerangka" />
              <span className="kerangka" />
              <span className="kerangka" />
              <span className="kerangka" />
            </li>
          ))}
        </ul>
      ) : bagian.length === 0 ? (
        <p className="redup kosong">{t("Menu tidak ditemukan. Coba kata lain atau pilih Semua.", "No match. Try another word or choose All.")}</p>
      ) : (
        bagian.map(({ k, isi }) => (
          <div key={k}>
            <h2 className="judulKategori">{KATEGORI[k][bahasa]}</h2>
            <ul className="kisi">
              {isi.map((m) => {
                const habis = toko.habis.includes(m.kode);
                const jumlah = keranjang.find((b) => b.kode === m.kode && b.oleh === saya)?.jumlah ?? 0;
                return (
                  <li key={m.kode} className="kartu" data-habis={habis}>
                    <div className="foto">
                      {m.foto && <Image src={m.foto} alt={m.nama[bahasa]} fill sizes="(max-width: 480px) 45vw, 200px" loading="eager" />}
                    </div>
                    <h3>{m.nama[bahasa]}</h3>
                    <p>{m.ket[bahasa]}</p>
                    <strong>{rupiah(m.harga)}</strong>
                    {jumlah > 0 ? (
                      <Jumlah t={t} nilai={jumlah} penuh={habis} kurang={() => ubah(m, saya!, -1)} tambah={() => ubah(m, saya!, 1)} />
                    ) : (
                      <button className="tambah" disabled={habis} onClick={() => ubah(m, saya!, 1)}>
                        {habis ? t("Habis", "Sold out") : t("Tambah", "Add")}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}

      {porsi > 0 && (
        <div className="melayang">
          <button className="keranjang" aria-label={t(`Keranjang, ${porsi} item`, `Cart, ${porsi} items`)} onClick={() => setLayar("pesanan")}>
            <BasketIcon size={26} weight="bold" aria-hidden />
            <b>{porsi}</b>
          </button>
          <button className="utama bilah" onClick={() => setLayar("pesanan")}>
            <span><small>Total</small>{rupiah(total(keranjang))}</span>
            <span>{t("Lihat pesanan", "Check out")} ({porsi})</span>
          </button>
        </div>
      )}

      {tampil && !masuk && (
        <Lembar judul={dinein && penuh ? t("Meja penuh", "Table full") : t("Selamat datang", "Welcome")}>
          {formMasuk}
        </Lembar>
      )}

      {lembar === "pelayan" && (
        <Lembar judul={t("Panggil pelayan", "Call a waiter")} tutup={() => setLembar(null)} tutupLabel={t("Batal", "Cancel")}>
          <button className="garis" onClick={() => panggil("bantuan")}>{t("Minta bantuan", "Need help")}</button>
          <button className="garis" onClick={() => panggil("bill")}>{t("Minta bill", "Ask for bill")}</button>
          <button className="garis" onClick={() => panggil("tambah")}>{t("Pesan lagi", "Order more")}</button>
        </Lembar>
      )}
    </section>
    </>
  );
}
