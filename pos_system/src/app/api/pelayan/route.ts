import { unstable_rethrow } from "next/navigation";
import { catatGalat } from "@/src/lib/galat";
import { daftarPelayan } from "@/src/lib/pelayan";

// Polling halaman pelayan. daftarPelayan() memeriksa staf dan mengalihkan bila tidak berhak.
export async function GET() {
  try {
    return Response.json(await daftarPelayan(), { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    unstable_rethrow(e);
    catatGalat("api/pelayan", e);
    return new Response(null, { status: 503 });
  }
}
