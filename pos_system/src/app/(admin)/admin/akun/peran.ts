import type { Peran, Teks } from "@/src/lib/tipe";

export const PERAN: Record<Peran, Teks> = {
  admin: { id: "Admin", en: "Admin" },
  pelayan: { id: "Pelayan", en: "Waiter" },
  dapur: { id: "Dapur", en: "Kitchen" },
};

export const KODE_PERAN = Object.keys(PERAN) as Peran[];
