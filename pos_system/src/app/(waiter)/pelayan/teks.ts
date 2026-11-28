import { rupiah } from "@/src/lib/format";
import type { CaraBayar, Panggilan, T } from "@/src/lib/tipe";

export function teksPanggilan(t: T, panggilan: Panggilan, cara: CaraBayar | null) {
  if (panggilan === "bantuan") return t("Minta bantuan", "Needs help");
  if (panggilan === "tambah") return t("Mau tambah pesanan", "Wants to order more");
  if (cara === "tunai") return t("Bayar tunai", "Paying cash");
  if (cara === "kartu") return t("Bayar kartu", "Paying by card");
  return t("Minta bill", "Wants the bill");
}

export const teksPesanan = (t: T, jumlah: number) => t(`${jumlah} pesanan`, `${jumlah} ${jumlah === 1 ? "order" : "orders"}`);

export const teksTagihan = (t: T, tagihan: number) => (tagihan > 0 ? t(`Belum dibayar ${rupiah(tagihan)}`, `${rupiah(tagihan)} unpaid`) : t("Tidak ada tagihan", "Nothing unpaid"));

export function teksCaraBayar(t: T, cara: CaraBayar | null) {
  if (cara === "tunai") return t("Cara bayar dipilih: tunai", "Chosen payment: cash");
  if (cara === "kartu") return t("Cara bayar dipilih: kartu (mesin EDC)", "Chosen payment: card (EDC machine)");
  return t("Cara bayar belum dipilih", "No payment method chosen");
}
