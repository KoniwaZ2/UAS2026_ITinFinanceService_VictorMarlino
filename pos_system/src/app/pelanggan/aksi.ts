"use server";

// Akun pelanggan. Semua isian lewat FormData: next dev mencetak argumen biasa server action ke terminal.
import { type AuthError, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { cariPelanggan, pelangganSaatIni, simpanTujuan, tujuanTersimpan } from "@/src/lib/akunPelanggan";
import { sql } from "@/src/lib/db";
import { enkripsi, kunciEnkripsi } from "@/src/lib/enkripsi";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import { klienPelanggan, klienTanpaSesi } from "@/src/lib/supabase";
import { klienAdmin } from "@/src/lib/supabaseAdmin";
import type { Hasil } from "@/src/lib/tipe";
import { periksaEmail, periksaPendaftaran, sandiSah, tokenEmailSah, tujuanSah } from "@/src/lib/validasi";

// Jawaban sama untuk email terdaftar maupun tidak. Batas kirim per email hanya terjadi pada akun
// yang ada, jadi tidak boleh ditampilkan.
function hasilKirimEmail(konteks: string, galat: AuthError | null): Hasil {
  if (!galat) return BERHASIL;
  if (galat.code === "over_request_rate_limit") return gagal("terlalu_sering");
  catatGalat(konteks, galat);
  return isAuthRetryableFetchError(galat) ? gagal("layanan_gagal") : BERHASIL;
}

function galatSandiBaru(sandi: unknown, ulang: unknown) {
  if (!sandiSah(sandi)) return "sandi_tidak_valid";
  return sandi === ulang ? null : "sandi_tidak_sama";
}

// Isian: email, nama, telepon, sandi, ulang, kembali.
export async function daftarPelanggan(formData: FormData): Promise<Hasil> {
  const isian = periksaPendaftaran({
    email: formData?.get?.("email"),
    nama: formData?.get?.("nama"),
    telepon: formData?.get?.("telepon"),
  });
  if ("galat" in isian) return gagal(isian.galat);
  const sandi = formData.get("sandi");
  const galatSandi = galatSandiBaru(sandi, formData.get("ulang"));
  if (galatSandi) return gagal(galatSandi);
  const { email, nama, telepon } = isian.data;

  const kunci = kunciEnkripsi();
  if (!kunci) {
    console.error("[daftarPelanggan] KUNCI_ENKRIPSI kosong atau bukan 32 byte base64");
    return gagal("kunci_belum_siap");
  }
  await simpanTujuan(formData.get("kembali"));

  try {
    // Disiapkan sebelum mendaftar, agar akun pasti bisa dihapus bila penyimpanan gagal.
    const admin = klienAdmin().auth.admin;
    const { data, error } = await klienTanpaSesi().auth.signUp({ email, password: sandi as string });
    if (error) {
      if (error.code === "user_already_exists" || error.code === "email_exists") return BERHASIL;
      if (error.status === 429) return gagal("terlalu_sering");
      if (error.code === "weak_password") return gagal("sandi_lemah");
      if (error.code === "email_address_invalid") return gagal("email_tidak_valid");
      if (error.code === "signup_disabled" || error.code === "email_provider_disabled") return gagal("pendaftaran_ditutup");
      throw error;
    }

    // Email yang sudah terverifikasi dibalas pengguna samaran tanpa identitas.
    const pengguna = data.user;
    if (!pengguna?.identities?.length) return BERHASIL;

    const hapus = async () => {
      const { error: galatHapus } = await admin.deleteUser(pengguna.id);
      if (galatHapus) catatGalat("daftarPelanggan: user Auth yatim", galatHapus);
    };
    // Sesi langsung diberikan berarti Confirm email mati di dashboard, padahal verifikasi wajib.
    if (data.session) {
      console.error("[daftarPelanggan] Confirm email belum diaktifkan di Supabase");
      await hapus();
      return gagal("layanan_gagal");
    }

    try {
      // Akun yang belum terverifikasi bisa mendaftar ulang; data pertama dipertahankan.
      await sql`
        insert into public.pelanggan (id, nama, telepon_terenkripsi)
        values (${pengguna.id}, ${nama}, ${enkripsi(telepon, kunci)})
        on conflict (id) do nothing
      `;
    } catch (e) {
      await hapus();
      throw e;
    }
  } catch (e) {
    catatGalat("daftarPelanggan", e);
    return gagal("layanan_gagal");
  }
  return BERHASIL;
}

// Isian: email, sandi, kembali.
export async function masukPelanggan(_sebelum: Hasil | null, formData: FormData): Promise<Hasil> {
  const email = periksaEmail(formData?.get?.("email"));
  const sandi = formData?.get?.("sandi");
  if ("galat" in email) return gagal(email.galat === "email_staf" ? email.galat : "isian_pelanggan_kosong");
  if (typeof sandi !== "string" || !sandi) return gagal("isian_pelanggan_kosong");

  const supabase = await klienPelanggan();
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.data, password: sandi });
  if (error) {
    if (error.status === 429) return gagal("terlalu_sering");
    // Supabase memeriksa sandi lebih dulu, jadi ini tidak membocorkan email terdaftar.
    if (error.code === "email_not_confirmed") return gagal("email_belum_diverifikasi");
    if (error.status === 400) return gagal("masuk_pelanggan_gagal");
    catatGalat("masukPelanggan", error);
    return gagal("layanan_gagal");
  }

  try {
    if (!(await cariPelanggan(data.user.id))) {
      await supabase.auth.signOut({ scope: "local" });
      return gagal("masuk_pelanggan_gagal");
    }
  } catch (e) {
    catatGalat("masukPelanggan", e);
    await supabase.auth.signOut({ scope: "local" });
    return gagal("layanan_gagal");
  }

  redirect(tujuanSah(formData.get("kembali")) ?? "/pelanggan/masuk");
}

// Tetap di halaman yang sama; nama pelanggan hilang setelah disegarkan.
export async function keluarPelanggan() {
  const supabase = await klienPelanggan();
  await supabase.auth.signOut({ scope: "local" });
  refresh();
}

// Isian: email, kembali.
export async function kirimUlangVerifikasi(formData: FormData): Promise<Hasil> {
  const email = periksaEmail(formData?.get?.("email"));
  if ("galat" in email) return gagal(email.galat);
  await simpanTujuan(formData.get("kembali"));
  const { error } = await klienTanpaSesi().auth.resend({ type: "signup", email: email.data });
  return hasilKirimEmail("kirimUlangVerifikasi", error);
}

// Isian: email, kembali.
export async function lupaSandi(formData: FormData): Promise<Hasil> {
  const email = periksaEmail(formData?.get?.("email"));
  if ("galat" in email) return gagal(email.galat);
  await simpanTujuan(formData.get("kembali"));
  const { error } = await klienTanpaSesi().auth.resetPasswordForEmail(email.data);
  return hasilKirimEmail("lupaSandi", error);
}

// Isian: token_hash, type. Dipanggil dari tombol, bukan saat halaman dibuka.
export async function konfirmasiEmail(_sebelum: Hasil | null, formData: FormData): Promise<Hasil> {
  const token = formData?.get?.("token_hash");
  const jenis = formData?.get?.("type");
  if (!tokenEmailSah(token) || (jenis !== "email" && jenis !== "recovery")) return gagal("tautan_tidak_berlaku");

  const supabase = await klienPelanggan();
  const { data, error } = await supabase.auth.verifyOtp({ token_hash: token, type: jenis });
  if (error || !data.user) {
    if (error?.status === 429) return gagal("terlalu_sering");
    if (error?.status && error.status < 500) return gagal("tautan_tidak_berlaku");
    catatGalat("konfirmasiEmail", error);
    return gagal("layanan_gagal");
  }

  try {
    if (!(await cariPelanggan(data.user.id))) {
      await supabase.auth.signOut({ scope: "local" });
      return gagal("tautan_tidak_berlaku");
    }
  } catch (e) {
    catatGalat("konfirmasiEmail", e);
    await supabase.auth.signOut({ scope: "local" });
    return gagal("layanan_gagal");
  }

  redirect(jenis === "recovery" ? "/pelanggan/sandi-baru" : ((await tujuanTersimpan()) ?? "/pelanggan/masuk"));
}

// Isian: sandi, ulang.
export async function gantiSandi(formData: FormData): Promise<Hasil> {
  const sandi = formData?.get?.("sandi");
  const galatSandi = galatSandiBaru(sandi, formData?.get?.("ulang"));
  if (galatSandi) return gagal(galatSandi);
  if (!(await pelangganSaatIni())) return gagal("tautan_tidak_berlaku");

  const supabase = await klienPelanggan();
  const { error } = await supabase.auth.updateUser({ password: sandi as string });
  if (error) {
    if (error.status === 429) return gagal("terlalu_sering");
    if (error.code === "same_password") return gagal("sandi_sama");
    if (error.code === "weak_password") return gagal("sandi_lemah");
    if (error.code === "reauthentication_needed") return gagal("tautan_tidak_berlaku");
    catatGalat("gantiSandi", error);
    return gagal("layanan_gagal");
  }
  // Perangkat lain yang masih masuk dengan sandi lama dikeluarkan.
  const { error: galatKeluar } = await supabase.auth.signOut({ scope: "others" });
  if (galatKeluar) catatGalat("gantiSandi", galatKeluar);
  return BERHASIL;
}
