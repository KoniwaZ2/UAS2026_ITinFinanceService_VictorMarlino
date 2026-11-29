import "server-only";
import { randomUUID } from "node:crypto";
import type { TransactionSql } from "postgres";
import { sql } from "./db";
import { BERHASIL, gagal } from "./galat";
import { MENIT_QRIS } from "./konstanta";
import type { Hasil, Id, QrisMenunggu } from "./tipe";

// QRIS versi offline hanya simulasi: pelanggan menekan "Saya sudah bayar" sebelum hitung mundur habis.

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

// Menandai QRIS yang waktunya habis, lalu mengembalikan yang masih menunggu.
export async function sinkronQris(sesiId: Id): Promise<QrisMenunggu | null> {
  await sql`
    update public.pembayaran set status = 'kedaluwarsa'
    where sesi_id = ${sesiId} and status = 'menunggu'
      and dibuat_pada <= now() - make_interval(mins => ${MENIT_QRIS})
  `;
  const [bayar] = await sql<{ jumlah: number; dibuat_pada: Date }[]>`
    select jumlah, dibuat_pada from public.pembayaran where sesi_id = ${sesiId} and status = 'menunggu'
  `;
  if (!bayar) return null;
  return {
    jumlah: bayar.jumlah,
    kedaluwarsaPada: new Date(bayar.dibuat_pada.getTime() + MENIT_QRIS * 60_000).toISOString(),
  };
}

// Jumlah dihitung buat_pembayaran.
export async function mulaiQrisSesi(sesiId: Id): Promise<Hasil> {
  // QRIS yang masih berlaku dipakai lagi.
  if (await sinkronQris(sesiId)) return BERHASIL;
  try {
    await sql`select public.buat_pembayaran(${sesiId}, 'qris', null, ${`SIM-${randomUUID()}`})`;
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
    // Sesi dikunci lebih dulu, urutannya sama dengan buat_pembayaran.
    await tx`select 1 from public.sesi where id = ${sesiId} for no key update`;
    const { count } = await tx`
      update public.pembayaran set status = 'lunas' where sesi_id = ${sesiId} and status = 'menunggu'
    `;
    if (!count) return gagal("qris_berakhir");
    await tutupBilaSelesai(tx, sesiId);
    return BERHASIL;
  });
}

export async function batalkanQrisSesi(sesiId: Id): Promise<Hasil> {
  await sql`update public.pembayaran set status = 'gagal' where sesi_id = ${sesiId} and status = 'menunggu'`;
  return BERHASIL;
}
