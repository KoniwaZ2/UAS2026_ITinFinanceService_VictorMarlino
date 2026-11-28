import { BUCKET_FOTO } from "./konstanta";

export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export const kodeAmbil = (urutan: number) => `TA-${String(urutan).padStart(3, "0")}`;

export const mengandung = (isi: string[], cari: string) =>
  isi.join("\n").toLowerCase().includes(cari.trim().toLowerCase());

// Nama objek bila URL berasal dari bucket foto menu proyek ini.
export function objekFoto(foto: string): string | null {
  try {
    const url = new URL(foto);
    const awalan = `/storage/v1/object/public/${BUCKET_FOTO}/`;
    if (url.origin !== new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin) return null;
    if (url.search || !url.pathname.startsWith(awalan)) return null;
    return url.pathname.slice(awalan.length) || null;
  } catch {
    return null;
  }
}

// Sumber lain ditolak karena next/image melempar galat untuk host yang tidak terdaftar.
export const fotoTampil = (foto?: string | null): foto is string =>
  !!foto && ((foto.startsWith("/") && !foto.startsWith("//")) || foto.startsWith("blob:") || objekFoto(foto) !== null);
