import { useState } from "react";
import { type Akun, type Baris, type Meja, type Menu, type Pesanan, MAKS_PAX } from "./data";

export function useToko(menuAwal: Menu[], mejaAwal: Meja[], pesananAwal: Pesanan[], akunAwal: Akun[]) {
  const [menu, setMenu] = useState(menuAwal);
  const [meja, setMeja] = useState(mejaAwal);
  const [pesanan, setPesanan] = useState(pesananAwal);
  const [habis, setHabis] = useState<string[]>([]);
  const [akun, setAkun] = useState(akunAwal);

  return {
    menu,
    setMenu,
    meja,
    pesanan,
    habis,
    akun,
    simpanAkun: (baru: Akun) =>
      setAkun((lama) => (lama.some((a) => a.kode === baru.kode) ? lama.map((a) => (a.kode === baru.kode ? baru : a)) : [...lama, baru])),
    bisaDinonaktifkan: (no: number) =>
      pesanan.filter((p) => p.meja === no).every((p) => p.lunas && p.status === "diantar"),
    ubahMeja: (no: number, perubahan: Partial<Meja>) =>
      setMeja((lama) => lama.map((m) => (m.no === no ? { ...m, ...perubahan } : m))),
    aktifkanMeja: (no: number) =>
      setMeja((lama) => lama.map((m) => (m.no === no ? { ...m, aktif: true, pax: 1 } : m))),
    aturPax: (no: number, pax: number) =>
      setMeja((lama) => lama.map((m) => (m.no === no ? { ...m, pax: Math.min(MAKS_PAX, Math.max(1, m.tamu.length, pax)) } : m))),
    ubahPesanan: (no: number, perubahan: Partial<Pesanan>) =>
      setPesanan((lama) => lama.map((p) => (p.no === no ? { ...p, ...perubahan } : p))),
    lunasiMeja: (no: number) =>
      setPesanan((lama) => lama.map((p) => (p.meja === no ? { ...p, lunas: true } : p))),
    kosongkanMeja: (no: number) => {
      setPesanan((lama) => lama.filter((p) => p.meja !== no));
      setMeja((lama) => lama.map((m) => (m.no === no ? { ...m, aktif: false, pax: 0, tamu: [], panggilan: null, caraBayar: undefined } : m)));
    },
    kirimPesanan: (mejaNo: number | null, atasNama: string, baris: Baris[], catatan: string, kode?: string) =>
      setPesanan((lama) => [
        ...lama,
        { no: Math.max(40, ...lama.map((p) => p.no)) + 1, meja: mejaNo, atasNama, baris, status: "baru", lunas: false, catatan, kode },
      ]),
    gantiHabis: (kode: string) =>
      setHabis((lama) => (lama.includes(kode) ? lama.filter((k) => k !== kode) : [...lama, kode])),
  };
}

export type Toko = ReturnType<typeof useToko>;
