import { rupiah } from "@/src/lib/format";
import type { CaraBayar, Panggilan, PesananStaf, T, Teks } from "@/src/lib/tipe";

export function teksPanggilan(t: T, panggilan: Panggilan, cara: CaraBayar | null) {
  if (panggilan === "bantuan") return t("Minta bantuan", "Needs help");
  if (panggilan === "tambah") return t("Mau tambah pesanan", "Wants to order more");
  if (cara === "tunai") return t("Bayar tunai", "Paying cash");
  if (cara === "kartu") return t("Bayar kartu", "Paying by card");
  return t("Minta bill", "Wants the bill");
}

export function pesanDiantar({ nomor, meja, kodeAmbil }: PesananStaf, ditutup?: boolean): Teks {
  const id = `Pesanan #${nomor} sudah diantar.`;
  const en = `Order #${nomor} marked served.`;
  if (!ditutup) return { id, en };
  return {
    id: `${id} ${meja === null ? `Take away ${kodeAmbil}` : `Meja ${meja}`} ditutup otomatis.`,
    en: `${en} ${meja === null ? `Take away ${kodeAmbil}` : `Table ${meja}`} closed automatically.`,
  };
}

export const teksPesanan = (t: T, jumlah: number) => t(`${jumlah} pesanan`, `${jumlah} ${jumlah === 1 ? "order" : "orders"}`);

export const teksTagihan = (t: T, tagihan: number) => (tagihan > 0 ? t(`Belum dibayar ${rupiah(tagihan)}`, `${rupiah(tagihan)} unpaid`) : t("Tidak ada tagihan", "Nothing unpaid"));

// Urutannya sama dengan pemeriksaan di server.
export function alasanTutup(t: T, s: { qrisMenunggu: number | null; tagihan: number; belumDiantar: number }) {
  return [
    s.qrisMenunggu !== null && t(`QRIS ${rupiah(s.qrisMenunggu)} masih menunggu`, `a ${rupiah(s.qrisMenunggu)} QRIS payment is pending`),
    s.tagihan > 0 && t(`tagihan ${rupiah(s.tagihan)} belum dibayar`, `${rupiah(s.tagihan)} is unpaid`),
    s.belumDiantar > 0 &&
      t(`${s.belumDiantar} pesanan belum diantar`, `${s.belumDiantar} ${s.belumDiantar === 1 ? "order is" : "orders are"} not served`),
  ].filter((x): x is string => x !== false);
}

export function teksCaraBayar(t: T, cara: CaraBayar | null) {
  if (cara === "tunai") return t("Cara bayar dipilih: tunai", "Chosen payment: cash");
  if (cara === "kartu") return t("Cara bayar dipilih: kartu (mesin EDC)", "Chosen payment: card (EDC machine)");
  return t("Cara bayar belum dipilih", "No payment method chosen");
}
