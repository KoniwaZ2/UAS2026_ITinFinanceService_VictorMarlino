export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export const kodeAmbil = (urutan: number) => `TA-${String(urutan).padStart(3, "0")}`;

export const mengandung = (isi: string[], cari: string) =>
  isi.join("\n").toLowerCase().includes(cari.trim().toLowerCase());

// Nama berkas bila foto diunggah admin. Foto bawaan di /menu tidak termasuk.
export const objekFoto = (foto: string): string | null => /^\/foto\/([\w-]+\.(?:jpg|png|webp))$/.exec(foto)?.[1] ?? null;

// Hanya berkas lokal. Tautan luar (termasuk foto lama dari penyimpanan online) tidak dipakai.
export const fotoTampil = (foto?: string | null): foto is string =>
  !!foto && ((foto.startsWith("/") && !foto.startsWith("//")) || foto.startsWith("blob:"));
