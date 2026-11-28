"use client";

import { useEffect, useState } from "react";
import type { DataDapur, DataPelayan, Jalur, KeadaanPelanggan } from "./tipe";

const JEDA = 4000;
const BATAS_TUNGGU = 10000;

// `awal` harus prop dari server apa adanya: setiap kali berganti (setelah server action), data ikut diganti.
function useBerkala<T>(url: string, awal: T) {
  const [dasar, setDasar] = useState(awal);
  const [data, setData] = useState(awal);
  const [terputus, setTerputus] = useState(false);
  if (dasar !== awal) {
    setDasar(awal);
    setData(awal);
  }

  useEffect(() => {
    let jadwal: ReturnType<typeof setTimeout> | undefined;
    let kendali: AbortController | null = null;

    async function ambil() {
      clearTimeout(jadwal);
      kendali?.abort();
      kendali = null;
      if (document.hidden) return;

      const ini = (kendali = new AbortController());
      const batas = setTimeout(() => ini.abort(), BATAS_TUNGGU);
      try {
        const respons = await fetch(url, { cache: "no-store", redirect: "manual", signal: ini.signal });
        // Sesi staf berakhir: muat ulang agar halaman mengalihkan ke login.
        if (respons.type === "opaqueredirect") return window.location.reload();
        if (!respons.ok) throw new Error(String(respons.status));
        const isi = (await respons.json()) as T;
        if (ini !== kendali) return;
        setData(isi);
        setTerputus(false);
      } catch {
        if (ini !== kendali) return;
        setTerputus(true);
      } finally {
        clearTimeout(batas);
      }
      jadwal = setTimeout(ambil, JEDA);
    }

    jadwal = setTimeout(ambil, JEDA);
    document.addEventListener("visibilitychange", ambil);
    return () => {
      document.removeEventListener("visibilitychange", ambil);
      clearTimeout(jadwal);
      const lama = kendali;
      kendali = null;
      lama?.abort();
    };
    // awal ikut jadi pemicu agar jawaban lama yang masih berjalan dibuang.
  }, [url, awal]);

  return { data, terputus };
}

export const useKeadaanPelanggan = ({ jenis, kode }: Jalur, awal: KeadaanPelanggan) =>
  useBerkala(`/api/pelanggan/${jenis}/${encodeURIComponent(kode)}`, awal);

export const useDataPelayan = (awal: DataPelayan) => useBerkala("/api/pelayan", awal);

export const useDataDapur = (awal: DataDapur) => useBerkala("/api/dapur", awal);
