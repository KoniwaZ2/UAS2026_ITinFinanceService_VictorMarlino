import { unstable_rethrow } from "next/navigation";
import { daftarDapur } from "@/src/lib/dapur";
import { catatGalat } from "@/src/lib/galat";

// Polling halaman dapur. daftarDapur() memeriksa staf dan mengalihkan bila tidak berhak.
export async function GET() {
  try {
    return Response.json(await daftarDapur(), { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    unstable_rethrow(e);
    catatGalat("api/dapur", e);
    return new Response(null, { status: 503 });
  }
}
