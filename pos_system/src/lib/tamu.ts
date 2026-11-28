import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";
import { kodeAmbil } from "./format";
import type { CaraBayar, Id, Jalur, Panggilan, Tamu } from "./tipe";

const UMUR_COOKIE = 60 * 60 * 24;

export type SesiTerbuka = {
  id: Id;
  meja: number | null;
  kodeAmbil: string | null;
  pax: number;
  panggilan: Panggilan | null;
  caraBayar: CaraBayar | null;
};

export type HasilCari =
  | { status: "terbuka"; sesi: SesiTerbuka }
  | { status: "tidak_dikenal" }
  | { status: "tidak_aktif"; meja: number }
  | { status: "tertutup" };

// Nomor urut bawa pulang dihitung dari waktu dibuka; berlaku untuk kueri dengan alias sesi "s".
export const urutanAmbil = () => sql`(
  select count(*) from public.sesi x
  where x.jenis = 'take_away' and (x.dibuka_pada, x.id) <= (s.dibuka_pada, s.id)
)::int`;

type BarisSesi = {
  id: Id | null;
  pax: number | null;
  panggilan: Panggilan | null;
  cara_bayar: CaraBayar | null;
};

const terbuka = (b: BarisSesi & { id: Id }, meja: number | null, ambil: string | null): HasilCari => ({
  status: "terbuka",
  sesi: { id: b.id, meja, kodeAmbil: ambil, pax: b.pax ?? 1, panggilan: b.panggilan, caraBayar: b.cara_bayar },
});

export async function cariSesi({ jenis, kode }: Jalur): Promise<HasilCari> {
  if (jenis === "dine_in") {
    const [baris] = await sql<(BarisSesi & { no: number })[]>`
      select m.no, s.id, s.pax, s.panggilan, s.cara_bayar
      from public.meja m
      left join public.sesi s on s.meja_no = m.no and s.ditutup_pada is null
      where m.kode_qr = ${kode}
    `;
    if (!baris) return { status: "tidak_dikenal" };
    const { id, no } = baris;
    return id ? terbuka({ ...baris, id }, no, null) : { status: "tidak_aktif", meja: no };
  }

  const [baris] = await sql<(BarisSesi & { id: Id; tutup: boolean; urutan: number })[]>`
    select s.id, s.pax, s.panggilan, s.cara_bayar, s.ditutup_pada is not null as tutup, ${urutanAmbil()} as urutan
    from public.sesi s
    where s.jenis = 'take_away' and s.kode_qr = ${kode}
  `;
  if (!baris) return { status: "tidak_dikenal" };
  return baris.tutup ? { status: "tertutup" } : terbuka(baris, null, kodeAmbil(baris.urutan));
}

const namaCookie = (kode: string) => `tamu_${kode}`;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Token dicocokkan bersama id sesi, jadi cookie dari sesi sebelumnya tidak berlaku.
export async function tamuSaatIni(kode: string, sesiId: Id): Promise<Pick<Tamu, "id" | "nama"> | undefined> {
  const token = (await cookies()).get(namaCookie(kode))?.value;
  if (!token) return;
  const [tamu] = await sql<Pick<Tamu, "id" | "nama">[]>`
    select id, nama from public.tamu where token_hash = ${hashToken(token)} and sesi_id = ${sesiId}
  `;
  return tamu;
}

// Untuk HP yang cookie-nya cocok dengan sesi yang sudah ditutup. Sesi yang ditutup paksa bisa masih punya tagihan.
export async function tamuSesiTertutup({ kode }: Jalur): Promise<{ dibayar: boolean } | undefined> {
  const token = (await cookies()).get(namaCookie(kode))?.value;
  if (!token) return;
  const [sesi] = await sql<{ dibayar: boolean }[]>`
    select exists (select 1 from public.pesanan p where p.sesi_id = s.id)
      and not exists (select 1 from public.v_pesanan v where v.sesi_id = s.id and not v.lunas and v.total > 0) as dibayar
    from public.tamu t
    join public.sesi s on s.id = t.sesi_id and s.ditutup_pada is not null
    left join public.meja m on m.no = s.meja_no
    where t.token_hash = ${hashToken(token)} and coalesce(m.kode_qr, s.kode_qr) = ${kode}
  `;
  return sesi;
}

// Hanya dari server action: cookie dipasang setelah baris tamu berhasil disimpan.
export async function daftarkanTamu(kode: string, sesiId: Id, nama: string) {
  const toples = await cookies();
  const token = randomBytes(32).toString("base64url");
  await sql`insert into public.tamu (sesi_id, nama, token_hash) values (${sesiId}, ${nama}, ${hashToken(token)})`;
  toples.set(namaCookie(kode), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: UMUR_COOKIE,
  });
}
