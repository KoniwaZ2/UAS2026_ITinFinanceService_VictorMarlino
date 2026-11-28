import { unstable_rethrow } from "next/navigation";
import { catatGalat } from "@/src/lib/galat";
import { keadaanPelanggan } from "@/src/lib/pelanggan";
import { jalurSah } from "@/src/lib/validasi";

// Polling halaman pelanggan. Isinya mengikuti cookie tamu, jadi tidak boleh disimpan di cache.
export async function GET(_permintaan: Request, { params }: { params: Promise<{ jenis: string; kode: string }> }) {
  const jalur = await params;
  if (!jalurSah(jalur)) return new Response(null, { status: 404 });

  try {
    return Response.json(await keadaanPelanggan(jalur), { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    unstable_rethrow(e);
    catatGalat("api/pelanggan", e);
    return new Response(null, { status: 503 });
  }
}
