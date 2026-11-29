"use server";

// Akun pelanggan. Semua isian lewat FormData: next dev mencetak argumen biasa server action ke terminal.
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/src/lib/db";
import { enkripsi, kunciEnkripsi } from "@/src/lib/enkripsi";
import { catatGalat, gagal } from "@/src/lib/galat";
import { cocokSandi, hashSandi } from "@/src/lib/sandi";
import { akhiriSesi, mulaiSesi } from "@/src/lib/sesiMasuk";
import type { Hasil, Id } from "@/src/lib/tipe";
import { periksaEmail, periksaPendaftaran, sandiSah, tujuanSah } from "@/src/lib/validasi";

// Isian: email, nama, telepon, sandi, ulang, kembali. Tanpa verifikasi email: akun langsung masuk.
export async function daftarPelanggan(formData: FormData): Promise<Hasil> {
  const isian = periksaPendaftaran({
    email: formData?.get?.("email"),
    nama: formData?.get?.("nama"),
    telepon: formData?.get?.("telepon"),
  });
  if ("galat" in isian) return gagal(isian.galat);
  const sandi = formData.get("sandi");
  if (!sandiSah(sandi)) return gagal("sandi_tidak_valid");
  if (sandi !== formData.get("ulang")) return gagal("sandi_tidak_sama");
  const { email, nama, telepon } = isian.data;

  try {
    const kunci = kunciEnkripsi();
    if (!kunci) {
      console.error("[daftarPelanggan] data/kunci.key bukan 32 byte base64");
      return gagal("kunci_belum_siap");
    }
    const hash = await hashSandi(sandi);
    const id = await sql.begin(async (tx) => {
      const [akun] = await tx<{ id: Id }[]>`
        insert into public.akun (email, sandi_hash) values (${email}, ${hash}) returning id
      `;
      await tx`
        insert into public.pelanggan (id, nama, telepon_terenkripsi)
        values (${akun.id}, ${nama}, ${enkripsi(telepon, kunci)})
      `;
      return akun.id;
    });
    await mulaiSesi("pelanggan", id);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return gagal("email_dipakai");
    catatGalat("daftarPelanggan", e);
    return gagal("layanan_gagal");
  }

  redirect(tujuanSah(formData.get("kembali")) ?? "/pelanggan/masuk");
}

// Isian: email, sandi, kembali.
export async function masukPelanggan(_sebelum: Hasil | null, formData: FormData): Promise<Hasil> {
  const email = periksaEmail(formData?.get?.("email"));
  const sandi = formData?.get?.("sandi");
  if ("galat" in email || typeof sandi !== "string" || !sandi) return gagal("isian_pelanggan_kosong");

  try {
    const [akun] = await sql<{ id: Id; sandi_hash: string }[]>`
      select a.id, a.sandi_hash from public.akun a
      join public.pelanggan p on p.id = a.id
      where a.email = ${email.data}
    `;
    if (!akun || !(await cocokSandi(sandi, akun.sandi_hash))) return gagal("masuk_pelanggan_gagal");
    await mulaiSesi("pelanggan", akun.id);
  } catch (e) {
    catatGalat("masukPelanggan", e);
    return gagal("layanan_gagal");
  }

  redirect(tujuanSah(formData.get("kembali")) ?? "/pelanggan/masuk");
}

// Tetap di halaman yang sama; nama pelanggan hilang setelah disegarkan.
export async function keluarPelanggan() {
  await akhiriSesi("pelanggan");
  refresh();
}
