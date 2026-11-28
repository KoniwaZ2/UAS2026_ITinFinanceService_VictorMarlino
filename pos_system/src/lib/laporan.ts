import "server-only";
import { wajibStaf } from "./auth";
import { sql } from "./db";
import type { HariLaporan, JenisSesi, Laporan, MenuTerjual, MetodeBayar, Periode } from "./tipe";
import { periodeSah, tanggalSah } from "./validasi";

const ZONA = "Asia/Jakarta";

// Tanggal kalender dihitung dalam UTC agar tidak bergantung pada zona server.
const tanggal = (tahun: number, bulan: number, hari: number) =>
  new Date(Date.UTC(tahun, bulan, hari)).toISOString().slice(0, 10);

function bagian(isi: string) {
  const t = new Date(isi);
  return { tahun: t.getUTCFullYear(), bulan: t.getUTCMonth(), hari: t.getUTCDate(), hariMinggu: t.getUTCDay() };
}

const hariIni = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

// Minggu berjalan dari Senin sampai Minggu.
function rentang(periode: Periode, acuan: string) {
  const { tahun, bulan, hari, hariMinggu } = bagian(acuan);
  if (periode === "bulanan") return { mulai: tanggal(tahun, bulan, 1), selesai: tanggal(tahun, bulan + 1, 0) };
  if (periode === "harian") return { mulai: acuan, selesai: acuan };
  const senin = hari - ((hariMinggu + 6) % 7);
  return { mulai: tanggal(tahun, bulan, senin), selesai: tanggal(tahun, bulan, senin + 6) };
}

// Tanggal acuan periode sebelumnya (-1) atau berikutnya (1). Bulanan selalu jatuh di tanggal 1.
export function geserAcuan(periode: Periode, acuan: string, arah: -1 | 1): string {
  const { tahun, bulan, hari } = bagian(acuan);
  if (periode === "bulanan") return tanggal(tahun, bulan + arah, 1);
  return tanggal(tahun, bulan, hari + arah * (periode === "mingguan" ? 7 : 1));
}

function daftarHari(mulai: string, selesai: string): string[] {
  const hasil = [mulai];
  for (let t = mulai; t < selesai; ) hasil.push((t = geserAcuan("harian", t, 1)));
  return hasil;
}

// Masukan boleh langsung dari searchParams: periode tidak sah menjadi harian, tanggal tidak sah menjadi hari ini.
export async function laporanPenjualan(periodeMasukan: unknown, acuanMasukan: unknown): Promise<Laporan> {
  await wajibStaf("admin");

  const periode = periodeSah(periodeMasukan) ? periodeMasukan : "harian";
  const acuan = tanggalSah(acuanMasukan) ? acuanMasukan : hariIni();
  const { mulai, selesai } = rentang(periode, acuan);

  // Satu snapshot agar total, rincian, dan daftar menu tidak berselisih saat ada pembayaran masuk.
  const [bayar, pesanan, menu] = await sql.begin("isolation level repeatable read read only", (tx) => {
    // Untuk kueri dengan alias pembayaran "b".
    const hariBayar = () => tx`to_char(b.lunas_pada at time zone ${ZONA}::text, 'YYYY-MM-DD')`;
    const lunasDalamRentang = () => tx`
      b.status = 'lunas'
      and b.lunas_pada >= (${mulai}::text::date)::timestamp at time zone ${ZONA}::text
      and b.lunas_pada < (${selesai}::text::date + 1)::timestamp at time zone ${ZONA}::text
    `;

    return Promise.all([
      tx<{ tanggal: string; metode: MetodeBayar; pendapatan: number }[]>`
        select ${hariBayar()} as tanggal, b.metode, sum(b.jumlah)::float8 as pendapatan
        from public.pembayaran b
        where ${lunasDalamRentang()}
        group by 1, 2
      `,
      tx<{ tanggal: string; jenis: JenisSesi; jumlah: number }[]>`
        select ${hariBayar()} as tanggal, s.jenis, count(*)::int as jumlah
        from public.pembayaran b
        join public.pesanan p on p.pembayaran_id = b.id
        join public.sesi s on s.id = p.sesi_id
        where ${lunasDalamRentang()}
        group by 1, 2
      `,
      tx<MenuTerjual[]>`
        select m.kode, m.nama_id, m.nama_en, m.kategori,
          sum(i.jumlah)::int as porsi, sum(i.harga * i.jumlah)::float8 as pendapatan
        from public.pembayaran b
        join public.pesanan p on p.pembayaran_id = b.id
        join public.item_pesanan i on i.pesanan_id = p.id
        join public.menu m on m.kode = i.menu_kode
        where ${lunasDalamRentang()}
        group by m.kode
        order by porsi desc, pendapatan desc, m.nama_id
      `,
    ]);
  });

  const harian = new Map<string, HariLaporan>(
    daftarHari(mulai, selesai).map((t) => [t, { tanggal: t, pendapatan: 0, jumlahPesanan: 0 }]),
  );
  const perMetode: Laporan["perMetode"] = { qris: 0, tunai: 0, kartu: 0 };
  const perJenis: Laporan["perJenis"] = { dine_in: 0, take_away: 0 };
  let pendapatan = 0;
  let jumlahPesanan = 0;

  for (const b of bayar) {
    pendapatan += b.pendapatan;
    perMetode[b.metode] += b.pendapatan;
    harian.get(b.tanggal)!.pendapatan += b.pendapatan;
  }
  for (const p of pesanan) {
    jumlahPesanan += p.jumlah;
    perJenis[p.jenis] += p.jumlah;
    harian.get(p.tanggal)!.jumlahPesanan += p.jumlah;
  }

  return {
    periode,
    acuan,
    mulai,
    selesai,
    pendapatan,
    jumlahPesanan,
    rataRata: jumlahPesanan ? Math.round(pendapatan / jumlahPesanan) : 0,
    porsi: menu.reduce((n, m) => n + m.porsi, 0),
    perMetode,
    perJenis,
    harian: [...harian.values()],
    menu: [...menu],
  };
}
