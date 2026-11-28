import "server-only";
import { randomUUID } from "node:crypto";
import type { TransactionSql } from "postgres";
import { sql } from "./db";
import { BERHASIL, catatGalat, gagal } from "./galat";
import { buatQris, kedaluwarsakan, MENIT_QRIS, qrisTersedia, statusTransaksi, type Transaksi, urlQr } from "./midtrans";
import type { Hasil, Id, QrisMenunggu, StatusBayar } from "./tipe";

const JEDA_CEK = 5000;
// Baris yang lebih muda dari ini mungkin masih menunggu jawaban charge, jadi "tidak ditemukan" belum berarti gagal.
const DETIK_CHARGE = 60;

type Menunggu = { orderId: string; jumlah: number; dibuatPada: Date; umur: number };

// Hanya penghemat panggilan per instance server; sumber kebenaran tetap database dan Midtrans.
const cek = new Map<string, { waktu: number; qrUrl: Promise<string | null> }>();

async function cariMenunggu(sesiId: Id): Promise<Menunggu | undefined> {
  const [baris] = await sql<Menunggu[]>`
    select midtrans_order_id as "orderId", jumlah, dibuat_pada as "dibuatPada",
      extract(epoch from now() - dibuat_pada)::int as umur
    from public.pembayaran
    where sesi_id = ${sesiId} and status = 'menunggu' and midtrans_order_id is not null
  `;
  return baris;
}

const tandaiGagal = (orderId: string) =>
  sql`update public.pembayaran set status = 'gagal' where midtrans_order_id = ${orderId} and status = 'menunggu'`;

// Sesi ditutup bila sudah ada pesanan, semuanya lunas dan diantar, dan tidak ada pembayaran yang menunggu.
export async function tutupBilaSelesai(tx: TransactionSql, sesiId: Id): Promise<boolean> {
  // Dikunci dulu, baru diperiksa dengan kueri terpisah agar pesanan yang masuk bersamaan ikut terhitung.
  const [buka] = await tx`select 1 from public.sesi where id = ${sesiId} and ditutup_pada is null for no key update`;
  if (!buka) return false;
  const { count } = await tx`
    update public.sesi set ditutup_pada = now(), panggilan = null, cara_bayar = null
    where id = ${sesiId}
      and exists (select 1 from public.pesanan where sesi_id = ${sesiId})
      and not exists (
        select 1 from public.v_pesanan
        where sesi_id = ${sesiId} and (status <> 'diantar' or (not lunas and total > 0))
      )
      and not exists (select 1 from public.pembayaran where sesi_id = ${sesiId} and status = 'menunggu')
  `;
  return count > 0;
}

function statusDari({ transaction_status: status, fraud_status: fraud }: Transaksi): StatusBayar | null {
  if (status === "settlement" || status === "capture") return !fraud || fraud === "accept" ? "lunas" : null;
  if (status === "pending") return "menunggu";
  if (status === "expire") return "kedaluwarsa";
  if (status === "deny" || status === "cancel" || status === "failure") return "gagal";
  return null;
}

// Idempoten. Status lunas tidak pernah diturunkan. `t` harus berasal dari Midtrans, bukan dari kiriman luar.
export async function terapkanTransaksi(orderId: string, t: Transaksi) {
  const status = statusDari(t);
  if (!status || status === "menunggu") return;

  await sql.begin(async (tx) => {
    // Sesi dikunci lebih dulu, urutannya sama dengan buat_pembayaran.
    const [sesi] = await tx<{ id: Id }[]>`
      select s.id from public.sesi s
      join public.pembayaran b on b.sesi_id = s.id
      where b.midtrans_order_id = ${orderId}
      for no key update of s
    `;
    if (!sesi) return;
    const [bayar] = await tx<{ id: Id; status: StatusBayar; jumlah: number }[]>`
      select id, status, jumlah from public.pembayaran where midtrans_order_id = ${orderId} for update
    `;
    if (bayar.status === "lunas") return;

    if (status !== "lunas") {
      if (bayar.status === "menunggu") await tx`update public.pembayaran set status = ${status} where id = ${bayar.id}`;
      return;
    }

    if (Number(t.gross_amount) !== bayar.jumlah) {
      console.error(`[qris] JUMLAH TIDAK COCOK order ${orderId}: tagihan ${bayar.jumlah}, diterima ${Number(t.gross_amount)}`);
      return;
    }
    if (bayar.status !== "menunggu") {
      const [{ total }] = await tx<{ total: number }[]>`
        select coalesce(sum(i.harga * i.jumlah), 0)::int as total
        from public.pesanan p join public.item_pesanan i on i.pesanan_id = p.id
        where p.pembayaran_id = ${bayar.id}
      `;
      if (total !== bayar.jumlah) {
        console.error(
          `[qris] PEMBAYARAN GANDA order ${orderId} sebesar ${bayar.jumlah}: dana masuk setelah dibatalkan dan pesanan sudah ditagih ulang. Periksa dan refund manual di Midtrans.`,
        );
        return;
      }
      console.warn(`[qris] pembayaran terlambat order ${orderId} sebesar ${bayar.jumlah}: diterima setelah dibatalkan, ditandai lunas.`);
    }
    await tx`update public.pembayaran set status = 'lunas' where id = ${bayar.id}`;
    await tutupBilaSelesai(tx, sesi.id);
  });
}

async function periksa({ orderId, umur }: Menunggu): Promise<string | null> {
  try {
    const t = await statusTransaksi(orderId);
    if (t.status_code === "404") {
      if (umur > DETIK_CHARGE) await tandaiGagal(orderId);
      return null;
    }
    await terapkanTransaksi(orderId, t);
    return t.transaction_id ? urlQr(t.transaction_id) : null;
  } catch (e) {
    catatGalat("qris/status", e);
    return null;
  }
}

// Mencocokkan pembayaran QRIS yang menunggu dengan Midtrans, lalu mengembalikan yang masih menunggu.
export async function sinkronQris(sesiId: Id, paksa = false): Promise<QrisMenunggu | null> {
  let bayar = await cariMenunggu(sesiId);
  if (!bayar) return null;

  let qrUrl: string | null = null;
  if (qrisTersedia()) {
    const { orderId } = bayar;
    let catatan = cek.get(orderId);
    if (!catatan || paksa || Date.now() - catatan.waktu >= JEDA_CEK) {
      const lama = catatan?.qrUrl;
      const baru = periksa(bayar);
      catatan = { waktu: Date.now(), qrUrl: lama ? lama.then((url) => url ?? baru) : baru };
      cek.set(orderId, catatan);
      await baru;
      bayar = await cariMenunggu(sesiId);
      if (!bayar) {
        cek.delete(orderId);
        return null;
      }
    }
    qrUrl = await catatan.qrUrl;
  }

  return {
    qrUrl,
    jumlah: bayar.jumlah,
    kedaluwarsaPada: new Date(bayar.dibuatPada.getTime() + MENIT_QRIS * 60_000).toISOString(),
  };
}

// Jumlah dihitung buat_pembayaran. Pembayaran disimpan dulu agar kunci sesi tidak ditahan selama memanggil Midtrans.
export async function mulaiQrisSesi(sesiId: Id): Promise<Hasil> {
  if (!qrisTersedia()) return gagal("qris_tidak_tersedia");
  // QR yang masih berlaku dipakai lagi.
  if (await sinkronQris(sesiId, true)) return BERHASIL;

  const orderId = `AKS-${randomUUID()}`;
  let jumlah: number;
  try {
    [{ jumlah }] = await sql<{ jumlah: number }[]>`
      select jumlah from public.buat_pembayaran(${sesiId}, 'qris', null, ${orderId})
    `;
  } catch (e) {
    const { message } = e as { message?: string };
    if (message === "pembayaran_menunggu") return BERHASIL;
    if (message === "tagihan_kosong" || message === "sesi_tertutup") return gagal(message);
    throw e;
  }

  try {
    const t = await buatQris(orderId, jumlah);
    const url = t.actions?.find((a) => a.name === "generate-qr-code")?.url;
    if (t.status_code !== "201" || !url) {
      console.error(`[qris/charge] ditolak Midtrans dengan kode ${t.status_code}`);
      await tandaiGagal(orderId);
      return gagal("qris_gagal");
    }
    cek.set(orderId, { waktu: Date.now(), qrUrl: Promise.resolve(url) });
    return BERHASIL;
  } catch (e) {
    catatGalat("qris/charge", e);
    // Transaksi bisa saja sudah terbuat; QR-nya tidak pernah ditampilkan.
    await kedaluwarsakan(orderId).catch(() => {});
    await tandaiGagal(orderId);
    return gagal("qris_gagal");
  }
}

// Berhasil hanya bila tidak ada lagi QRIS yang bisa dibayar untuk sesi ini.
export async function batalkanQrisSesi(sesiId: Id): Promise<Hasil> {
  const bayar = await cariMenunggu(sesiId);
  if (!bayar) return BERHASIL;
  if (!qrisTersedia()) return gagal("qris_tidak_tersedia");
  const { orderId, umur } = bayar;

  try {
    let t = await kedaluwarsakan(orderId);
    // Ditolak, misalnya karena sudah dibayar: ikuti status sebenarnya.
    if (t.status_code !== "407") t = await statusTransaksi(orderId);
    if (t.status_code === "404") {
      if (umur <= DETIK_CHARGE) return gagal("batal_qris_gagal");
      await tandaiGagal(orderId);
    } else {
      await terapkanTransaksi(orderId, t);
    }
  } catch (e) {
    catatGalat("qris/batal", e);
    return gagal("batal_qris_gagal");
  }

  const [{ status }] = await sql<{ status: StatusBayar }[]>`
    select status from public.pembayaran where midtrans_order_id = ${orderId}
  `;
  if (status === "menunggu") return gagal("batal_qris_gagal");
  cek.delete(orderId);
  return status === "lunas" ? gagal("qris_sudah_dibayar") : BERHASIL;
}
