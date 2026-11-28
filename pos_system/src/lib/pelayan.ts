import "server-only";
import { wajibStaf } from "./auth";
import { sql } from "./db";
import { kodeAmbil } from "./format";
import { menuAktif } from "./menu";
import { pesananTerbuka } from "./pesanan";
import { urutanAmbil } from "./tamu";
import type { CaraBayar, DataPelayan, Id, Panggilan, PesananStaf } from "./tipe";

const ringkas = (pesanan: PesananStaf[]) => ({
  jumlahPesanan: pesanan.length,
  belumDiantar: pesanan.filter((p) => p.status !== "diantar").length,
  tagihan: pesanan.reduce((n, p) => (p.lunas ? n : n + p.total), 0),
});

export async function daftarPelayan(): Promise<DataPelayan> {
  await wajibStaf("pelayan");

  const [meja, bawaPulang, pesanan, menu] = await Promise.all([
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
    sql<{ kode_qr: string; dibuka_pada: Date; urutan: number; nama: string | null }[]>`
      select s.kode_qr, s.dibuka_pada, ${urutanAmbil()} as urutan,
        (select t.nama from public.tamu t where t.sesi_id = s.id limit 1) as nama
      from public.sesi s
      where s.jenis = 'take_away' and s.ditutup_pada is null
      order by s.dibuka_pada
    `,
    pesananTerbuka("v_pesanan"),
    menuAktif(),
  ]);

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
            ...ringkas(pesanan.filter((p) => p.meja === m.no)),
          }
        : null,
    })),
    bawaPulang: bawaPulang.map((s) => {
      const kode = kodeAmbil(s.urutan);
      return {
        kodeQr: s.kode_qr,
        kodeAmbil: kode,
        nama: s.nama,
        dibukaPada: s.dibuka_pada.toISOString(),
        ...ringkas(pesanan.filter((p) => p.kodeAmbil === kode)),
      };
    }),
    pesanan,
    menu,
  };
}
