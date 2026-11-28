"use server";

import { refresh } from "next/cache";
import { wajibStaf } from "@/src/lib/auth";
import { sql } from "@/src/lib/db";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import type { Hasil, HasilBawaPulang, Id, KodeGalat } from "@/src/lib/tipe";
import { kodeQrSah, paxSah } from "@/src/lib/validasi";

const mejaSah = (meja: unknown): meja is number =>
  typeof meja === "number" && Number.isInteger(meja) && meja > 0 && meja <= 32767;

function kodeGalat(konteks: string, e: unknown): KodeGalat {
  const { code, message, constraint_name } = (e ?? {}) as { code?: string; message?: string; constraint_name?: string };
  if (message === "pax_di_bawah_jumlah_tamu") return "pax_di_bawah_tamu";
  if (code === "23505" && constraint_name === "sesi_satu_terbuka_per_meja") return "meja_sudah_aktif";
  if (code === "23503" && constraint_name === "sesi_meja_no_fkey") return "meja_tidak_ada";
  catatGalat(konteks, e);
  return "layanan_gagal";
}

async function simpan(konteks: string, jalankan: () => Promise<Hasil>): Promise<Hasil> {
  let hasil: Hasil;
  try {
    hasil = await jalankan();
  } catch (e) {
    hasil = gagal(kodeGalat(konteks, e));
  }
  // Penolakan biasanya berarti layar pelayan sudah usang, jadi tetap disegarkan.
  if (hasil.ok || hasil.galat !== "layanan_gagal") refresh();
  return hasil;
}

export async function aktifkanMeja(meja: number, pax: number): Promise<Hasil> {
  const staf = await wajibStaf("pelayan");
  if (!mejaSah(meja)) return gagal("meja_tidak_ada");
  if (!paxSah(pax)) return gagal("pax_tidak_valid");

  return simpan("aktifkanMeja", async () => {
    await sql`
      insert into public.sesi (jenis, meja_no, pax, dibuka_oleh)
      values ('dine_in', ${meja}, ${pax}, ${staf.id})
    `;
    return BERHASIL;
  });
}

export async function ubahPax(meja: number, pax: number): Promise<Hasil> {
  await wajibStaf("pelayan");
  if (!mejaSah(meja)) return gagal("meja_tidak_ada");
  if (!paxSah(pax)) return gagal("pax_tidak_valid");

  return simpan("ubahPax", async () => {
    const { count } = await sql`update public.sesi set pax = ${pax} where meja_no = ${meja} and ditutup_pada is null`;
    return count ? BERHASIL : gagal("meja_tidak_aktif");
  });
}

export async function tutupMeja(meja: number): Promise<Hasil> {
  await wajibStaf("pelayan");
  if (!mejaSah(meja)) return gagal("meja_tidak_ada");

  return simpan("tutupMeja", () =>
    sql.begin(async (tx): Promise<Hasil> => {
      // Kunci sesi agar tidak ada pesanan atau tamu baru di antara pemeriksaan dan penutupan.
      const [sesi] = await tx<{ id: Id }[]>`
        select id from public.sesi where meja_no = ${meja} and ditutup_pada is null for no key update
      `;
      if (!sesi) return gagal("meja_tidak_aktif");

      const [{ jumlah, belum }] = await tx<{ jumlah: number; belum: number }[]>`
        select count(*)::int as jumlah, (count(*) filter (where not lunas or status <> 'diantar'))::int as belum
        from public.v_pesanan where sesi_id = ${sesi.id}
      `;
      if (belum > 0) return gagal("pesanan_belum_selesai");

      await tx`
        update public.sesi
        set ditutup_pada = now(), panggilan = null, cara_bayar = null,
          alasan_tutup = ${jumlah ? null : "tanpa_pesanan"}
        where id = ${sesi.id}
      `;
      return BERHASIL;
    }),
  );
}

export async function buatBawaPulang(): Promise<HasilBawaPulang> {
  const staf = await wajibStaf("pelayan");
  let kode: string;
  try {
    // kode_qr diisi trigger.
    const [sesi] = await sql<{ kode_qr: string }[]>`
      insert into public.sesi (jenis, pax, dibuka_oleh) values ('take_away', 1, ${staf.id}) returning kode_qr
    `;
    kode = sesi.kode_qr;
  } catch (e) {
    catatGalat("buatBawaPulang", e);
    return { ok: false, galat: "layanan_gagal" };
  }
  refresh();
  return { ok: true, kode };
}

export async function batalkanBawaPulang(kode: string): Promise<Hasil> {
  await wajibStaf("pelayan");
  if (!kodeQrSah(kode)) return gagal("kode_tidak_dikenal");

  return simpan("batalkanBawaPulang", () =>
    sql.begin(async (tx): Promise<Hasil> => {
      const [sesi] = await tx<{ id: Id }[]>`
        select id from public.sesi
        where jenis = 'take_away' and kode_qr = ${kode} and ditutup_pada is null
        for no key update
      `;
      if (!sesi) return gagal("sesi_tertutup");

      const [ada] = await tx`select 1 from public.pesanan where sesi_id = ${sesi.id} limit 1`;
      if (ada) return gagal("sesi_ada_pesanan");

      await tx`update public.sesi set ditutup_pada = now(), alasan_tutup = 'dibatalkan' where id = ${sesi.id}`;
      return BERHASIL;
    }),
  );
}
