"use client";

import Jumlah from "@/src/components/Jumlah";
import { useBahasa } from "@/src/lib/bahasa";
import { rupiah } from "@/src/lib/format";
import { KATEGORI } from "@/src/lib/konstanta";
import type { Kategori, MenuPelanggan } from "@/src/lib/tipe";
import { namaMenu, penuhItem } from "./bersama";
import Foto from "./Foto";

type Props = {
  menu: MenuPelanggan[];
  jumlah: (kode: string) => number;
  ubah: (m: MenuPelanggan, selisih: number) => void;
  // Baris keranjang sudah penuh atau pesanan tidak bisa ditambah lagi.
  tertahan: boolean;
  takBisaPesan: boolean;
};

export default function DaftarMenu({ menu, jumlah, ubah, tertahan, takBisaPesan }: Props) {
  const { bahasa, t } = useBahasa();

  // Tombol Tambah dan pengatur jumlah saling menggantikan, jadi fokus dipindahkan.
  function ubahDanFokus(e: React.MouseEvent, m: MenuPelanggan, selisih: number) {
    const kartu = e.currentTarget.closest("li");
    ubah(m, selisih);
    setTimeout(() => {
      if (!kartu || kartu.contains(document.activeElement)) return;
      kartu.querySelector<HTMLElement>(".jumlah button:last-child, button.tambah")?.focus({ preventScroll: true });
    });
  }

  return (Object.keys(KATEGORI) as Kategori[]).map((k) => {
    const isi = menu.filter((m) => m.kategori === k);
    if (isi.length === 0) return null;
    return (
      <section key={k} aria-labelledby={`kategori-${k}`}>
        <h2 id={`kategori-${k}`} className="judulKategori">{KATEGORI[k][bahasa]}</h2>
        <ul className="kisi">
          {isi.map((m) => {
            const nama = namaMenu(m, bahasa);
            const ket = bahasa === "id" ? m.ket_id : m.ket_en;
            const n = jumlah(m.kode);
            return (
              <li key={m.kode} className="kartu" data-habis={m.habis} data-dipilih={n > 0}>
                <Foto foto={m.foto} alt={nama} ukuran="(max-width: 700px) 45vw, 240px" />
                <h3>{nama}</h3>
                {ket && <p>{ket}</p>}
                <strong>{rupiah(m.harga)}</strong>
                {n > 0 && !m.habis ? (
                  <Jumlah nilai={n} untuk={nama} penuh={penuhItem(n)} kurang={() => ubah(m, -1)} tambah={() => ubah(m, 1)} />
                ) : (
                  <button
                    type="button"
                    className="tambah"
                    aria-label={m.habis ? t(`${nama} habis`, `${nama} is sold out`) : t(`Tambah ${nama}`, `Add ${nama}`)}
                    disabled={m.habis || tertahan || takBisaPesan}
                    onClick={(e) => ubahDanFokus(e, m, 1)}
                  >
                    {m.habis ? t("Habis", "Sold out") : t("Tambah", "Add")}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    );
  });
}
