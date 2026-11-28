import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

export const MENIT_QRIS = 15;
const BATAS_TUNGGU = 8000;

export type Transaksi = {
  status_code?: string;
  transaction_id?: string;
  order_id?: string;
  gross_amount?: string;
  transaction_status?: string;
  fraud_status?: string;
  actions?: { name: string; url: string }[];
};

const kunci = () => process.env.MIDTRANS_SERVER_KEY?.trim() ?? "";
const dasar = () =>
  process.env.MIDTRANS_IS_PRODUCTION === "true" ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com";

export const qrisTersedia = () => kunci() !== "";

// Hasil Midtrans dibaca dari status_code di badan respons, bukan dari status HTTP.
async function panggil(jalur: string, badan?: object, metode = badan ? "POST" : "GET"): Promise<Transaksi> {
  const respons = await fetch(`${dasar()}/v2/${jalur}`, {
    method: metode,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${kunci()}:`).toString("base64")}`,
    },
    body: badan && JSON.stringify(badan),
    cache: "no-store",
    signal: AbortSignal.timeout(BATAS_TUNGGU),
  });
  return (await respons.json()) as Transaksi;
}

export const buatQris = (orderId: string, jumlah: number) =>
  panggil("charge", {
    payment_type: "qris",
    transaction_details: { order_id: orderId, gross_amount: jumlah },
    qris: { acquirer: "gopay" },
    custom_expiry: { expiry_duration: MENIT_QRIS, unit: "minute" },
  });

export const statusTransaksi = (orderId: string) => panggil(`${encodeURIComponent(orderId)}/status`);

export const kedaluwarsakan = (orderId: string) => panggil(`${encodeURIComponent(orderId)}/expire`, undefined, "POST");

// Cadangan bila URL dari respons charge tidak ada di instance server ini.
export const urlQr = (transactionId: string) => `${dasar()}/v2/qris/${encodeURIComponent(transactionId)}/qr-code`;

export function tandaTanganSah(orderId: string, statusCode: string, grossAmount: string, tanda: string) {
  if (!qrisTersedia()) return false;
  const harapan = createHash("sha512").update(orderId + statusCode + grossAmount + kunci()).digest("hex");
  const a = Buffer.from(harapan);
  const b = Buffer.from(tanda);
  return a.length === b.length && timingSafeEqual(a, b);
}
