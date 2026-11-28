"use server";

import { refresh } from "next/cache";
import { wajibStaf } from "@/src/lib/auth";
import { sql } from "@/src/lib/db";
import { BERHASIL, catatGalat, gagal } from "@/src/lib/galat";
import type { DataMenu, Hasil, Kategori } from "@/src/lib/tipe";
import { periksaMenu } from "@/src/lib/validasi";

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

export async function tambahMenu(data: DataMenu): Promise<Hasil> {
  await wajibStaf("admin");
  const menu = periksaMenu(data);
  if ("galat" in menu) return gagal(menu.galat);

  const awalan = AWALAN_KODE[menu.data.kategori];
  return simpan("tambahMenu", () =>
    sql.begin(async (tx) => {
      // Kunci agar dua penambahan bersamaan tidak mendapat nomor yang sama.
      await tx`select pg_advisory_xact_lock(hashtext('public.menu.kode'))`;
      const [{ nomor }] = await tx<{ nomor: number }[]>`
        select coalesce(max(split_part(kode, '-', 2)::int), 0) + 1 as nomor
        from public.menu where kode ~ ${`^${awalan}-[0-9]+$`}
      `;
      const kode = `${awalan}-${String(nomor).padStart(3, "0")}`;
      return tx`insert into public.menu ${tx({ ...menu.data, kode })}`;
    }),
  );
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
