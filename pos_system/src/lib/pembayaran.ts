import "server-only";
import { randomUUID } from "node:crypto";
import { sql, type TransactionSql } from "./db";
import { BERHASIL, gagal } from "./galat";
import { MENIT_QRIS } from "./konstanta";
import { buatPembayaran } from "./tagihan";
import type { Hasil, Id, QrisMenunggu } from "./tipe";

// QRIS versi offline hanya simulasi: pelanggan menekan "Saya sudah bayar" sebelum hitung mundur habis.

// Sesi ditutup bila sudah ada pesanan, semuanya lunas dan diantar, dan tidak ada pembayaran yang menunggu.
export async function tutupBilaSelesai(tx: TransactionSql, sesiId: Id): Promise<boolean> {
  const [buka] = await tx`select 1 from sesi where id = ${sesiId} and ditutup_pada is null`;
  if (!buka) return false;
  const { count } = await tx`
    update sesi set ditutup_pada = now(), panggilan = null, cara_bayar = null
    where id = ${sesiId}
      and exists (select 1 from pesanan where sesi_id = ${sesiId})
      and not exists (
        select 1 from v_pesanan
        where sesi_id = ${sesiId} and (status <> 'diantar' or (not lunas and total > 0))
      )
      and not exists (select 1 from pembayaran where sesi_id = ${sesiId} and status = 'menunggu')
  `;
  return count > 0;
}

// Menandai QRIS yang waktunya habis, lalu mengembalikan yang masih menunggu.
export async function sinkronQris(sesiId: Id): Promise<QrisMenunggu | null> {
  await sql`
    update pembayaran set status = 'kedaluwarsa'
    where sesi_id = ${sesiId} and status = 'menunggu'
      and dibuat_pada <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', ${`-${MENIT_QRIS} minutes`})
  `;
  const [bayar] = await sql<{ jumlah: number; dibuat_pada: Date }[]>`
    select jumlah, dibuat_pada from pembayaran where sesi_id = ${sesiId} and status = 'menunggu'
  `;
  if (!bayar) return null;
  return {
    jumlah: bayar.jumlah,
    kedaluwarsaPada: new Date(bayar.dibuat_pada.getTime() + MENIT_QRIS * 60_000).toISOString(),
  };
}

// Jumlah dihitung buatPembayaran.
export async function mulaiQrisSesi(sesiId: Id): Promise<Hasil> {
  // QRIS yang masih berlaku dipakai lagi.
  if (await sinkronQris(sesiId)) return BERHASIL;
  try {
    await sql.begin((tx) => buatPembayaran(tx, { sesiId, metode: "qris", kodeTransaksi: `SIM-${randomUUID()}` }));
  } catch (e) {
    const { message } = e as { message?: string };
    if (message === "pembayaran_menunggu") return BERHASIL;
    if (message === "tagihan_kosong" || message === "sesi_tertutup") return gagal(message);
    throw e;
  }
  return BERHASIL;
}

export async function konfirmasiQrisSesi(sesiId: Id): Promise<Hasil> {
  await sinkronQris(sesiId);
  return sql.begin(async (tx): Promise<Hasil> => {
    const { count } = await tx`
      update pembayaran set status = 'lunas', lunas_pada = now() where sesi_id = ${sesiId} and status = 'menunggu'
    `;
    if (!count) return gagal("qris_berakhir");
    await tutupBilaSelesai(tx, sesiId);
    return BERHASIL;
  });
}

export async function batalkanQrisSesi(sesiId: Id): Promise<Hasil> {
  await sql`update pembayaran set status = 'gagal' where sesi_id = ${sesiId} and status = 'menunggu'`;
  return BERHASIL;
}
