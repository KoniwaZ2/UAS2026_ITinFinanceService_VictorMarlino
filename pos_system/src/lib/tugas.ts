import type { DataPelayan, TugasPelayan } from "./tipe";

// Urutan: panggilan (termasuk bawa pulang yang akan bayar di kasir), pesanan siap diantar, lalu meja yang perlu ditanya mau bayar atau pesan lagi.
export function daftarTugas({ meja, bawaPulang, pesanan }: DataPelayan): TugasPelayan[] {
  return [
    ...meja.flatMap(({ no, sesi }): TugasPelayan[] =>
      sesi?.panggilan ? [{ jenis: "panggilan", meja: no, panggilan: sesi.panggilan, caraBayar: sesi.caraBayar }] : [],
    ),
    ...bawaPulang.flatMap(({ kodeQr, kodeAmbil, nama, panggilan, caraBayar, tagihan }): TugasPelayan[] =>
      panggilan === "bill" && tagihan > 0
        ? [{ jenis: "kasir", meja: null, kodeQr, kodeAmbil, nama, caraBayar, tagihan }]
        : [],
    ),
    ...pesanan.filter((p) => p.status === "siap").map((p): TugasPelayan => ({ jenis: "antar", pesanan: p })),
    ...meja.flatMap(({ no, sesi }): TugasPelayan[] =>
      sesi && sesi.panggilan !== "bill" && sesi.belumDiantar === 0 && sesi.tagihan > 0
        ? [{ jenis: "tanya", meja: no, tagihan: sesi.tagihan }]
        : [],
    ),
  ];
}
