import "server-only";
import { sql } from "./db";
import { kodeAmbil } from "./format";
import { urutanAmbil } from "./tamu";
import type { PesananStaf } from "./tipe";

type Baris = Omit<PesananStaf, "kodeAmbil" | "dibuatPada"> & { urutan: number | null; dibuat_pada: Date };

// Tanpa pemeriksaan staf: panggil hanya setelah wajibStaf(). Item digabung dalam satu kueri untuk menghemat polling.
export async function pesananTerbuka(sumber: "v_pesanan" | "v_pesanan_dapur"): Promise<PesananStaf[]> {
  const baris = await sql<Baris[]>`
    select p.id, p.nomor, p.meja_no as meja, p.atas_nama as "atasNama", p.status, p.lunas, p.total, p.catatan, p.dibuat_pada,
      case when p.jenis = 'take_away' then ${urutanAmbil()} end as urutan,
      coalesce(
        (
          select json_agg(json_build_object(
            'menu_kode', i.menu_kode, 'nama_id', i.nama_id, 'nama_en', i.nama_en,
            'harga', i.harga, 'jumlah', i.jumlah, 'catatan', i.catatan
          ) order by i.id)
          from public.item_pesanan i where i.pesanan_id = p.id
        ),
        '[]'
      ) as item
    from public.${sql(sumber)} p
    join public.sesi s on s.id = p.sesi_id
    where p.sesi_ditutup_pada is null
    order by p.nomor
  `;
  return baris.map(({ urutan, dibuat_pada, ...p }) => ({
    ...p,
    kodeAmbil: urutan === null ? null : kodeAmbil(urutan),
    dibuatPada: dibuat_pada.toISOString(),
  }));
}
