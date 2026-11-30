import type { TransactionSql } from "./sqlite";
import type { Id, MetodeBayar } from "./tipe";

type Isian = {
  sesiId: Id;
  metode: MetodeBayar;
  diterimaOleh?: Id | null;
  kodeTransaksi?: string | null;
  jumlahDiharapkan?: number | null;
};

// Menagih semua pesanan sesi yang belum tertutup. Tunai dan kartu langsung lunas, QRIS menunggu.
// Panggil di dalam sql.begin() agar pemeriksaan dan penulisan tidak disela.
export async function buatPembayaran(tx: TransactionSql, isian: Isian): Promise<number> {
  const { sesiId, metode, diterimaOleh = null, kodeTransaksi = null, jumlahDiharapkan = null } = isian;
  const [sesi] = await tx<{ ditutup_pada: Date | null }[]>`select ditutup_pada from sesi where id = ${sesiId}`;
  if (!sesi) throw new Error("sesi_tidak_ada");
  if (sesi.ditutup_pada) throw new Error("sesi_tertutup");

  const [tertunda] = await tx`select 1 from pembayaran where sesi_id = ${sesiId} and status = 'menunggu'`;
  if (tertunda) throw new Error("pembayaran_menunggu");

  const [{ jumlah }] = await tx<{ jumlah: number }[]>`
    select coalesce(sum(i.harga * i.jumlah), 0) as jumlah
    from pesanan p
    join item_pesanan i on i.pesanan_id = p.id
    left join pembayaran b on b.id = p.pembayaran_id
    where p.sesi_id = ${sesiId} and (b.id is null or b.status in ('gagal', 'kedaluwarsa'))
  `;
  if (jumlah === 0) throw new Error("tagihan_kosong");
  if (jumlahDiharapkan !== null && jumlahDiharapkan !== jumlah) throw new Error("jumlah_berubah");

  const lunas = metode !== "qris";
  const [bayar] = await tx<{ id: Id }[]>`
    insert into pembayaran (sesi_id, metode, jumlah, status, kode_transaksi, diterima_oleh, lunas_pada)
    values (${sesiId}, ${metode}, ${jumlah}, ${lunas ? "lunas" : "menunggu"}, ${kodeTransaksi}, ${diterimaOleh},
      ${lunas ? new Date() : null})
    returning id
  `;
  await tx`
    update pesanan set pembayaran_id = ${bayar.id}
    where sesi_id = ${sesiId}
      and exists (select 1 from item_pesanan i where i.pesanan_id = pesanan.id)
      and not exists (
        select 1 from pembayaran b
        where b.id = pesanan.pembayaran_id and b.status in ('menunggu', 'lunas') and b.id <> ${bayar.id}
      )
  `;
  return jumlah;
}
