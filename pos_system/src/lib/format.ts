export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export const mengandung = (isi: string[], cari: string) =>
  isi.join("\n").toLowerCase().includes(cari.trim().toLowerCase());
