"use server";

import { refresh } from "next/cache";
import { cariStaf, wajibStaf } from "@/src/lib/auth";
import { sql } from "@/src/lib/db";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import { hashSandi } from "@/src/lib/sandi";
import type { DataAkun, Hasil, KodeGalat } from "@/src/lib/tipe";
import { periksaAkun, sandiSah, uuidSah } from "@/src/lib/validasi";

function kodeGalat(konteks: string, e: unknown): KodeGalat {
  const { code, message } = (e ?? {}) as { code?: string; message?: string };
  if (message === "admin_terakhir") return "admin_terakhir";
  // 23505: nama pengguna kembar di tabel staf.
  if (code === "23505") return "pengguna_dipakai";
  catatGalat(konteks, e);
  return "layanan_gagal";
}

// Isian: nama, pengguna, peran, sandi.
export async function tambahAkun(_sebelum: Hasil | null, formData: FormData): Promise<Hasil> {
  await wajibStaf("admin");
  const akun = periksaAkun({
    nama: formData?.get?.("nama"),
    pengguna: formData?.get?.("pengguna"),
    peran: formData?.get?.("peran"),
  });
  if ("galat" in akun) return gagal(akun.galat);
  const sandi = formData.get("sandi");
  if (!sandiSah(sandi)) return gagal("sandi_tidak_valid");
  const { nama, pengguna, peran } = akun.data;

  try {
    const hash = await hashSandi(sandi);
    await sql.begin(async (tx) => {
      const [{ id }] = await tx<{ id: string }[]>`insert into public.akun (sandi_hash) values (${hash}) returning id`;
      await tx`
        insert into public.staf (id, nama, pengguna, peran)
        values (${id}, ${nama}, ${pengguna}, ${peran})
      `;
    });
  } catch (e) {
    return gagal(kodeGalat("tambahAkun", e));
  }

  refresh();
  return BERHASIL;
}

export async function ubahAkun(id: string, data: DataAkun): Promise<Hasil> {
  await wajibStaf("admin");
  if (!uuidSah(id)) return gagal("akun_tidak_ada");
  const akun = periksaAkun(data);
  if ("galat" in akun) return gagal(akun.galat);
  const { aktif } = data;
  if (typeof aktif !== "boolean") return gagal("data_tidak_valid");
  const { nama, pengguna, peran } = akun.data;

  try {
    const { count } = await sql`
      update public.staf
      set nama = ${nama}, pengguna = ${pengguna}, peran = ${peran}, aktif = ${aktif}
      where id = ${id}
    `;
    if (!count) return gagal("akun_tidak_ada");
  } catch (e) {
    return gagal(kodeGalat("ubahAkun", e));
  }

  refresh();
  return BERHASIL;
}

// Isian: id, sandi.
export async function aturSandi(_sebelum: Hasil | null, formData: FormData): Promise<Hasil> {
  await wajibStaf("admin");
  const id = formData?.get?.("id");
  if (!uuidSah(id)) return gagal("akun_tidak_ada");
  const sandi = formData.get("sandi");
  if (!sandiSah(sandi)) return gagal("sandi_tidak_valid");

  try {
    if (!(await cariStaf(id))) return gagal("akun_tidak_ada");
    const hash = await hashSandi(sandi);
    await sql.begin(async (tx) => {
      await tx`update public.akun set sandi_hash = ${hash} where id = ${id}`;
      // Perangkat yang masih masuk dengan sandi lama dikeluarkan.
      await tx`delete from public.sesi_masuk where akun_id = ${id}`;
    });
  } catch (e) {
    return gagal(kodeGalat("aturSandi", e));
  }

  refresh();
  return BERHASIL;
}
