"use server";

import { randomUUID } from "node:crypto";
import { refresh } from "next/cache";
import { wajibStaf } from "@/src/lib/auth";
import { sql } from "@/src/lib/db";
import { objekFoto } from "@/src/lib/format";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import { BATAS, BUCKET_FOTO } from "@/src/lib/konstanta";
import { klienAdmin } from "@/src/lib/supabaseAdmin";
import type { DataMenu, Hasil, HasilTambahMenu, Kategori } from "@/src/lib/tipe";
import { jenisFoto, periksaMenu } from "@/src/lib/validasi";

const AWALAN_KODE: Record<Kategori, string> = { makanan: "MKN", minuman: "MNM", dessert: "DST" };

const kodeSah = (kode: unknown): kode is string => typeof kode === "string" && kode !== "";

async function simpan(konteks: string, jalankan: () => PromiseLike<{ count: number }>): Promise<Hasil> {
  try {
    const { count } = await jalankan();
    if (count === 0) return gagal("menu_tidak_ada");
  } catch (e) {
    catatGalat(konteks, e);
    return gagal("layanan_gagal");
  }
  refresh();
  return BERHASIL;
}

export async function tambahMenu(data: DataMenu): Promise<HasilTambahMenu> {
  await wajibStaf("admin");
  const menu = periksaMenu(data);
  if ("galat" in menu) return { ok: false, galat: menu.galat };

  const awalan = AWALAN_KODE[menu.data.kategori];
  let kodeBaru = "";
  const hasil = await simpan("tambahMenu", () =>
    sql.begin(async (tx) => {
      // Kunci agar dua penambahan bersamaan tidak mendapat nomor yang sama.
      await tx`select pg_advisory_xact_lock(hashtext('public.menu.kode'))`;
      const [{ nomor }] = await tx<{ nomor: number }[]>`
        select coalesce(max(split_part(kode, '-', 2)::int), 0) + 1 as nomor
        from public.menu where kode ~ ${`^${awalan}-[0-9]+$`}
      `;
      kodeBaru = `${awalan}-${String(nomor).padStart(3, "0")}`;
      return tx`insert into public.menu ${tx({ ...menu.data, kode: kodeBaru })}`;
    }),
  );
  return hasil.ok ? { ok: true, kode: kodeBaru } : hasil;
}

export async function ubahMenu(kode: string, data: DataMenu): Promise<Hasil> {
  await wajibStaf("admin");
  if (!kodeSah(kode)) return gagal("menu_tidak_ada");
  const menu = periksaMenu(data);
  if ("galat" in menu) return gagal(menu.galat);

  return simpan(
    "ubahMenu",
    () => sql`update public.menu set ${sql(menu.data)} where kode = ${kode} and dihapus_pada is null`,
  );
}

export async function tandaiHabis(kode: string, habis: boolean): Promise<Hasil> {
  await wajibStaf("pelayan", "dapur");
  if (!kodeSah(kode)) return gagal("menu_tidak_ada");
  if (typeof habis !== "boolean") return gagal("data_tidak_valid");

  return simpan(
    "tandaiHabis",
    () => sql`update public.menu set habis = ${habis} where kode = ${kode} and dihapus_pada is null`,
  );
}

export async function hapusMenu(kode: string): Promise<Hasil> {
  await wajibStaf("admin");
  if (!kodeSah(kode)) return gagal("menu_tidak_ada");

  return simpan(
    "hapusMenu",
    () => sql`update public.menu set dihapus_pada = now() where kode = ${kode} and dihapus_pada is null`,
  );
}

// Mengembalikan foto sebelumnya, atau undefined bila menunya tidak ada.
const gantiKolomFoto = (kode: string, foto: string | null) =>
  sql.begin(async (tx) => {
    const [lama] = await tx<{ foto: string | null }[]>`
      select foto from public.menu where kode = ${kode} and dihapus_pada is null for update
    `;
    if (lama) await tx`update public.menu set foto = ${foto} where kode = ${kode}`;
    return lama;
  });

// Gagal menghapus hanya menyisakan berkas yatim, jadi tidak menggagalkan aksi.
async function buangObjek(foto: string | null) {
  const nama = foto && objekFoto(foto);
  if (!nama) return;
  try {
    const { error } = await klienAdmin().storage.from(BUCKET_FOTO).remove([nama]);
    if (error) catatGalat("buangFoto", error);
  } catch (e) {
    catatGalat("buangFoto", e);
  }
}

export async function unggahFoto(kode: string, isian: FormData): Promise<Hasil> {
  await wajibStaf("admin");
  if (!kodeSah(kode)) return gagal("menu_tidak_ada");
  const berkas = isian instanceof FormData ? isian.get("foto") : null;
  if (!(berkas instanceof Blob)) return gagal("foto_tidak_valid");
  if (berkas.size > BATAS.fotoByte) return gagal("foto_terlalu_besar");

  let terunggah: string | null = null;
  try {
    const isi = new Uint8Array(await berkas.arrayBuffer());
    const jenis = jenisFoto(isi);
    if (!jenis) return gagal("foto_tidak_valid");
    const [ada] = await sql`select 1 from public.menu where kode = ${kode} and dihapus_pada is null`;
    if (!ada) return gagal("menu_tidak_ada");

    const bucket = klienAdmin().storage.from(BUCKET_FOTO);
    const nama = `${kode.replace(/[^\w-]/g, "")}-${randomUUID()}.${jenis.akhiran}`;
    const { error } = await bucket.upload(nama, isi, { contentType: jenis.mime, cacheControl: "31536000" });
    if (error) {
      catatGalat("unggahFoto", error);
      return gagal(/bucket not found/i.test(error.message) ? "foto_belum_siap" : "foto_gagal");
    }
    terunggah = bucket.getPublicUrl(nama).data.publicUrl;

    const lama = await gantiKolomFoto(kode, terunggah);
    if (!lama) {
      await buangObjek(terunggah);
      return gagal("menu_tidak_ada");
    }
    await buangObjek(lama.foto);
  } catch (e) {
    catatGalat("unggahFoto", e);
    await buangObjek(terunggah);
    return gagal("foto_gagal");
  }
  refresh();
  return BERHASIL;
}

export async function hapusFoto(kode: string): Promise<Hasil> {
  await wajibStaf("admin");
  if (!kodeSah(kode)) return gagal("menu_tidak_ada");

  try {
    const lama = await gantiKolomFoto(kode, null);
    if (!lama) return gagal("menu_tidak_ada");
    await buangObjek(lama.foto);
  } catch (e) {
    catatGalat("hapusFoto", e);
    return gagal("layanan_gagal");
  }
  refresh();
  return BERHASIL;
}
