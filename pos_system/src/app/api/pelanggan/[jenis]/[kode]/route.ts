import { unstable_rethrow } from "next/navigation";
import { catatGalat } from "@/src/lib/galat";
import { keadaanPelanggan } from "@/src/lib/pelanggan";
import { jalurSah } from "@/src/lib/validasi";

// Polling halaman pelanggan. Isinya mengikuti cookie tamu, jadi tidak boleh disimpan di cache.
export async function GET(_permintaan: Request, { params }: { params: Promise<{ jenis: string; kode: string }> }) {
  const jalur = await params;
  if (!jalurSah(jalur)) return new Response(null, { status: 404 });

  try {
    let isi = await keadaanPelanggan(jalur);
    // Cek status QRIS di dalamnya bisa menutup sesi. Dibaca ulang agar HP tidak sempat kembali ke menu.
    if (isi.keadaan === "bergabung" && isi.pesanan.length && isi.pesanan.every((p) => p.lunas && p.status === "diantar")) {
      isi = await keadaanPelanggan(jalur);
    }
    return Response.json(isi, { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    unstable_rethrow(e);
    catatGalat("api/pelanggan", e);
    return new Response(null, { status: 503 });
  }
}
