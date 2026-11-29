import { readFile } from "node:fs/promises";
import path from "node:path";
import { folderFoto } from "@/src/lib/penyimpanan";

const TIPE: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

// Foto menu yang diunggah admin. Nama berkas selalu baru, jadi boleh disimpan lama oleh peramban.
export async function GET(_permintaan: Request, { params }: { params: Promise<{ nama: string }> }) {
  const { nama } = await params;
  const cocok = /^[\w-]+\.(jpg|png|webp)$/.exec(nama);
  if (!cocok) return new Response(null, { status: 404 });
  try {
    const isi = await readFile(path.join(folderFoto, nama));
    return new Response(isi, {
      headers: { "Content-Type": TIPE[cocok[1]], "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
