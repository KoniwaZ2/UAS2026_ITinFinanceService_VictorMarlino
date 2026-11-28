import "server-only";
import { wajibStaf } from "./auth";
import { sql } from "./db";
import { kodeAmbil } from "./format";
import { urutanAmbil } from "./tamu";
import type { CaraBayar, DataPelayan, Id, Panggilan } from "./tipe";

type Ringkasan = { sesi_id: Id; jumlahPesanan: number; belumDiantar: number; tagihan: number };

export async function daftarPelayan(): Promise<DataPelayan> {
  await wajibStaf("pelayan");

  const [meja, bawaPulang, ringkasan] = await Promise.all([
    sql<
      {
        no: number;
        kode_qr: string;
        sesi_id: Id | null;
        pax: number | null;
        panggilan: Panggilan | null;
        cara_bayar: CaraBayar | null;
        dibuka_pada: Date | null;
        tamu: string[];
      }[]
    >`
      select m.no, m.kode_qr, s.id as sesi_id, s.pax, s.panggilan, s.cara_bayar, s.dibuka_pada,
        array(select t.nama from public.tamu t where t.sesi_id = s.id order by t.dibuat_pada) as tamu
      from public.meja m
      left join public.sesi s on s.meja_no = m.no and s.ditutup_pada is null
      order by m.no
    `,
    sql<{ id: Id; kode_qr: string; dibuka_pada: Date; urutan: number; nama: string | null }[]>`
      select s.id, s.kode_qr, s.dibuka_pada, ${urutanAmbil()} as urutan,
        (select t.nama from public.tamu t where t.sesi_id = s.id limit 1) as nama
      from public.sesi s
      where s.jenis = 'take_away' and s.ditutup_pada is null
      order by s.dibuka_pada
    `,
    sql<Ringkasan[]>`
      select sesi_id,
        count(*)::int as "jumlahPesanan",
        (count(*) filter (where status <> 'diantar'))::int as "belumDiantar",
        coalesce(sum(total) filter (where not lunas), 0)::int as tagihan
      from public.v_pesanan
      where sesi_ditutup_pada is null
      group by sesi_id
    `,
  ]);

  const ringkas = (id: Id) => {
    const r = ringkasan.find((x) => x.sesi_id === id);
    return { jumlahPesanan: r?.jumlahPesanan ?? 0, belumDiantar: r?.belumDiantar ?? 0, tagihan: r?.tagihan ?? 0 };
  };

  return {
    meja: meja.map((m) => ({
      no: m.no,
      kodeQr: m.kode_qr,
      sesi: m.sesi_id
        ? {
            pax: m.pax!,
            tamu: [...m.tamu],
            panggilan: m.panggilan,
            caraBayar: m.cara_bayar,
            dibukaPada: m.dibuka_pada!.toISOString(),
            ...ringkas(m.sesi_id),
          }
        : null,
    })),
    bawaPulang: bawaPulang.map((s) => ({
      kodeQr: s.kode_qr,
      kodeAmbil: kodeAmbil(s.urutan),
      nama: s.nama,
      dibukaPada: s.dibuka_pada.toISOString(),
      ...ringkas(s.id),
    })),
  };
}
