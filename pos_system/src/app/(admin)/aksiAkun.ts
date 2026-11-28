"use server";

import { refresh } from "next/cache";
import { emailStaf } from "@/src/lib/akun";
import { cariStaf, wajibStaf } from "@/src/lib/auth";
import { sql } from "@/src/lib/db";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import { klienAdmin } from "@/src/lib/supabaseAdmin";
import type { DataAkun, Hasil, KodeGalat } from "@/src/lib/tipe";
import { periksaAkun, sandiSah, uuidSah } from "@/src/lib/validasi";

function kodeGalat(konteks: string, e: unknown): KodeGalat {
  const { code, message } = (e ?? {}) as { code?: string; message?: string };
  if (message === "admin_terakhir") return "admin_terakhir";
  // 23505: nama pengguna kembar di tabel staf.
  if (code === "23505" || code === "email_exists") return "pengguna_dipakai";
  if (code === "weak_password") return "sandi_lemah";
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
    const [kembar] = await sql`select 1 from public.staf where pengguna = ${pengguna}`;
    if (kembar) return gagal("pengguna_dipakai");

    const auth = klienAdmin().auth.admin;
    const { data, error } = await auth.createUser({
      email: emailStaf(pengguna),
      password: sandi,
      email_confirm: true,
    });
    if (error) throw error;

    try {
      await sql`
        insert into public.staf (id, nama, pengguna, peran)
        values (${data.user.id}, ${nama}, ${pengguna}, ${peran})
      `;
    } catch (e) {
      const { error: galatHapus } = await auth.deleteUser(data.user.id);
      if (galatHapus) catatGalat("tambahAkun: user Auth yatim", galatHapus);
      throw e;
    }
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

  const gantiEmail = async (ke: string) => {
    const { error } = await klienAdmin().auth.admin.updateUserById(id, {
      email: emailStaf(ke),
      email_confirm: true,
    });
    if (error) throw error;
  };
  const diAuth: { penggunaLama?: string } = {};

  try {
    const ada = await sql.begin(async (tx) => {
      const [lama] = await tx<{ pengguna: string }[]>`
        select pengguna from public.staf where id = ${id} for update
      `;
      if (!lama) return false;

      // Tabel diubah lebih dulu: jika admin_terakhir atau nama kembar menolak, Auth belum tersentuh.
      await tx`
        update public.staf
        set nama = ${nama}, pengguna = ${pengguna}, peran = ${peran}, aktif = ${aktif}
        where id = ${id}
      `;
      if (lama.pengguna !== pengguna) {
        diAuth.penggunaLama = lama.pengguna;
        await gantiEmail(pengguna);
      }
      return true;
    });
    if (!ada) return gagal("akun_tidak_ada");
  } catch (e) {
    // Transaksi batal, jadi email di Auth dikembalikan agar tetap sama dengan tabel.
    if (diAuth.penggunaLama) {
      await gantiEmail(diAuth.penggunaLama).catch((galat) => catatGalat("ubahAkun: email Auth tidak kembali", galat));
    }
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
    const { error } = await klienAdmin().auth.admin.updateUserById(id, { password: sandi });
    if (error) throw error;
  } catch (e) {
    return gagal(kodeGalat("aturSandi", e));
  }

  refresh();
  return BERHASIL;
}
