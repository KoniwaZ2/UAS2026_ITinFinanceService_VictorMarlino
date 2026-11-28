"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useRef, useTransition } from "react";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { useGeser } from "@/src/lib/gerak";
import type { JenisSesi, Laporan, MetodeBayar, Periode } from "@/src/lib/tipe";
import MenuTerlaris from "./MenuTerlaris";

type Props = { laporan: Laporan; sebelum: string; sesudah: string };

export default function LaporanPenjualan({ laporan, sebelum, sesudah }: Props) {
  const { bahasa, t } = useBahasa();
  const router = useRouter();
  const [sibuk, mulai] = useTransition();
  const [pilihan, setPilihan] = useOptimistic({ periode: laporan.periode, acuan: laporan.acuan });
  const isian = useRef<HTMLInputElement>(null);
  const urutanPeriode = ["harian", "mingguan", "bulanan"].indexOf(laporan.periode);
  // Jenis periode menentukan arah lebih dulu, baru tanggalnya.
  useGeser(urutanPeriode * 1e6 + Date.parse(laporan.acuan) / 864e5, ".aplikasi .isiLaporan");

  // Isian dibiarkan tak terkontrol agar tanggal bisa diketik bertahap.
  useEffect(() => {
    isian.current!.value = pilihan.acuan;
  }, [pilihan.acuan]);

  function buka(periode: Periode, acuan: string) {
    mulai(() => {
      setPilihan({ periode, acuan });
      router.push(`/admin/laporan?periode=${periode}&tanggal=${acuan}`, { scroll: false });
    });
  }

  const format = (tanggal: string, opsi: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(bahasa === "id" ? "id-ID" : "en-GB", { timeZone: "UTC", ...opsi }).format(new Date(tanggal));
  const panjang = { day: "numeric", month: "long", year: "numeric" } as const;

  const rentang =
    laporan.periode === "harian"
      ? format(laporan.mulai, { weekday: "long", ...panjang })
      : laporan.periode === "bulanan"
        ? format(laporan.mulai, { month: "long", year: "numeric" })
        : `${format(laporan.mulai, { day: "numeric", month: "short" })} ${t("sampai", "to")} ${format(laporan.selesai, { day: "numeric", month: "short", year: "numeric" })}`;

  const PERIODE: [Periode, string][] = [
    ["harian", t("Harian", "Daily")],
    ["mingguan", t("Mingguan", "Weekly")],
    ["bulanan", t("Bulanan", "Monthly")],
  ];
  const METODE: [MetodeBayar, string][] = [
    ["qris", "QRIS"],
    ["tunai", t("Tunai", "Cash")],
    ["kartu", t("Kartu", "Card")],
  ];
  const JENIS: [JenisSesi, string][] = [
    ["dine_in", t("Makan di sini", "Dine in")],
    ["take_away", "Take away"],
  ];

  const persen = (bagian: number, total: number) => (total ? Math.round((bagian / total) * 100) : 0);
  const jumlahPesanan = (n: number) => t(`${n} pesanan`, `${n} ${n === 1 ? "order" : "orders"}`);
  const tertinggi = Math.max(1, ...laporan.harian.map((h) => h.pendapatan));
  const kosong = laporan.jumlahPesanan === 0 && laporan.pendapatan === 0;

  return (
    <div className="laporan">
      <h2 className="sr-only">{t("Laporan penjualan", "Sales report")}</h2>

      <div className="kendali">
        <div
          className="periode"
          role="group"
          aria-label={t("Periode", "Period")}
          style={{ "--posisi": PERIODE.findIndex(([kode]) => kode === pilihan.periode) } as React.CSSProperties}
        >
          {PERIODE.map(([kode, teks]) => (
            <button
              key={kode}
              type="button"
              aria-pressed={pilihan.periode === kode}
              onClick={() => pilihan.periode !== kode && buka(kode, pilihan.acuan)}
            >
              {teks}
            </button>
          ))}
        </div>
        <div className="geser">
          <button type="button" className="garis" aria-label={t("Periode sebelumnya", "Previous period")} onClick={() => buka(pilihan.periode, sebelum)}>
            <CaretLeftIcon size={20} weight="bold" aria-hidden />
          </button>
          <input
            ref={isian}
            type="date"
            aria-label={t("Tanggal", "Date")}
            defaultValue={laporan.acuan}
            onChange={(e) => {
              const { value } = e.target;
              // Saat tahun sedang diketik nilainya sementara berawalan 0.
              if (value.startsWith("2") && value !== pilihan.acuan) buka(pilihan.periode, value);
            }}
            onBlur={(e) => {
              if (!e.target.value.startsWith("2")) e.target.value = pilihan.acuan;
            }}
          />
          <button type="button" className="garis" aria-label={t("Periode berikutnya", "Next period")} onClick={() => buka(pilihan.periode, sesudah)}>
            <CaretRightIcon size={20} weight="bold" aria-hidden />
          </button>
        </div>
      </div>

      <span className="sr-only" role="status">{sibuk && t("Memuat laporan", "Loading the report")}</span>

      <div className="isiLaporan" data-memuat={sibuk} aria-busy={sibuk}>
        <p className="rentang" role="status">{rentang}</p>

        {kosong ? (
          <p className="kosong redup">
            {t(
              "Belum ada pembayaran lunas pada periode ini. Pilih tanggal atau periode lain.",
              "No completed payments in this period. Pick another date or period.",
            )}
          </p>
        ) : (
          <>
            <dl className="ringkas">
              <div>
                <dt>{t("Pendapatan", "Revenue")}</dt>
                <dd>{rupiah(laporan.pendapatan)}</dd>
              </div>
              <div>
                <dt>{t("Pesanan", "Orders")}</dt>
                <dd>{laporan.jumlahPesanan}</dd>
              </div>
              <div>
                <dt>{t("Rata-rata per pesanan", "Average per order")}</dt>
                <dd>{rupiah(laporan.rataRata)}</dd>
              </div>
              <div>
                <dt>{t("Porsi terjual", "Portions sold")}</dt>
                <dd>{laporan.porsi}</dd>
              </div>
            </dl>

            <div className="duaKolom">
              <div>
                {laporan.periode !== "harian" && (
                  <section>
                    <h3>{t("Per hari", "By day")}</h3>
                    <ul className="perHari">
                      {laporan.harian.map((h) => (
                        <li key={h.tanggal}>
                          <span>{format(h.tanggal, { weekday: "short", day: "numeric" })}</span>
                          <span className="batang" aria-hidden>
                            <i style={{ width: `${(h.pendapatan / tertinggi) * 100}%` }} />
                          </span>
                          <span className="nilai">
                            <strong>{rupiah(h.pendapatan)}</strong>
                            <small>{jumlahPesanan(h.jumlahPesanan)}</small>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                <section>
                  <h3>{t("Metode bayar", "Payment method")}</h3>
                  <dl className="bagi">
                    {METODE.map(([kode, teks]) => (
                      <div key={kode}>
                        <dt>{teks}</dt>
                        <dd>
                          <strong>{rupiah(laporan.perMetode[kode])}</strong>
                          <small>{persen(laporan.perMetode[kode], laporan.pendapatan)}%</small>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section>
                  <h3>{t("Jenis pesanan", "Order type")}</h3>
                  <dl className="bagi">
                    {JENIS.map(([kode, teks]) => (
                      <div key={kode}>
                        <dt>{teks}</dt>
                        <dd>
                          <strong>{jumlahPesanan(laporan.perJenis[kode])}</strong>
                          <small>{persen(laporan.perJenis[kode], laporan.jumlahPesanan)}%</small>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </div>

              <MenuTerlaris menu={laporan.menu} />
            </div>

            <p className="catatanLaporan redup">
              {t("Dihitung dari pembayaran lunas, menurut waktu Jakarta.", "Counted from completed payments, Jakarta time.")}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
