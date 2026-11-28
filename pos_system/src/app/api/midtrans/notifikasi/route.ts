import { sql } from "@/src/lib/db";
import { catatGalat } from "@/src/lib/galat";
import { qrisTersedia, statusTransaksi, tandaTanganSah } from "@/src/lib/midtrans";
import { terapkanTransaksi } from "@/src/lib/pembayaran";

// Notifikasi pembayaran dari Midtrans. Kode selain 2xx membuat Midtrans mengirim ulang.
export async function POST(permintaan: Request) {
  if (!qrisTersedia()) return new Response(null, { status: 503 });

  const isi = (await permintaan.json().catch(() => null)) as Record<string, unknown> | null;
  const { order_id, status_code, gross_amount, signature_key } = isi ?? {};
  if (
    typeof order_id !== "string" ||
    typeof status_code !== "string" ||
    typeof gross_amount !== "string" ||
    typeof signature_key !== "string"
  ) {
    return new Response(null, { status: 400 });
  }
  if (!tandaTanganSah(order_id, status_code, gross_amount, signature_key)) return new Response(null, { status: 403 });

  try {
    const [ada] = await sql`select 1 from public.pembayaran where midtrans_order_id = ${order_id}`;
    if (!ada) {
      console.warn("[api/midtrans] notifikasi untuk order yang tidak dikenal");
      return new Response(null, { status: 200 });
    }
    // Tanda tangan tidak mencakup transaction_status, jadi status diambil ulang dari Midtrans.
    const transaksi = await statusTransaksi(order_id);
    if (!transaksi.transaction_status) return new Response(null, { status: 503 });
    await terapkanTransaksi(order_id, transaksi);
    return new Response(null, { status: 200 });
  } catch (e) {
    catatGalat("api/midtrans", e);
    return new Response(null, { status: 503 });
  }
}
