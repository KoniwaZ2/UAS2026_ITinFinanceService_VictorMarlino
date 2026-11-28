export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export const kodeAmbil = (urutan: number) => `TA-${String(urutan).padStart(3, "0")}`;

export const mengandung = (isi: string[], cari: string) =>
  isi.join("\n").toLowerCase().includes(cari.trim().toLowerCase());
