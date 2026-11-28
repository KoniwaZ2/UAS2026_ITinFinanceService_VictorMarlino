"use client";

import { EyeIcon, EyeSlashIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { unstable_rethrow } from "next/navigation";
import { useId, useState } from "react";
import { useBahasa } from "@/src/lib/bahasa";
import { BATAS } from "@/src/lib/konstanta";
import { PESAN_GALAT } from "@/src/lib/pesanGalat";
import type { Hasil, KodeGalat } from "@/src/lib/tipe";

// Koneksi putus membuat server action melempar galat; redirect() harus tetap diteruskan.
export async function aman(jalankan: () => Promise<Hasil>): Promise<Hasil> {
  try {
    return await jalankan();
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, galat: "layanan_gagal" };
  }
}

export const fokusGalat = (form: HTMLElement | null) =>
  setTimeout(() => form?.querySelector<HTMLElement>('[aria-invalid="true"], [data-galat] input, [data-peringatan]')?.focus());

function GalatIsian({ id, kode }: { id: string; kode?: KodeGalat }) {
  const { bahasa } = useBahasa();
  if (!kode) return null;
  return (
    <p id={id} className="galat">
      <WarningCircleIcon size={18} weight="bold" aria-hidden />
      {PESAN_GALAT[kode][bahasa]}
    </p>
  );
}

export function Peringatan({ kode, children }: { kode?: KodeGalat | null; children?: React.ReactNode }) {
  const { bahasa } = useBahasa();
  if (!kode) return null;
  return (
    <div className="peringatan" role="alert" tabIndex={-1} data-peringatan>
      <WarningCircleIcon size={20} weight="bold" aria-hidden />
      <p>
        {PESAN_GALAT[kode][bahasa]}
        {children}
      </p>
    </div>
  );
}

type Keterangan = { label: string; galat?: KodeGalat; bantuan?: string };

const aria = (id: string, { galat, bantuan }: Keterangan) => ({
  id,
  "aria-invalid": galat ? true : undefined,
  "aria-describedby": galat ? `${id}-galat` : bantuan ? `${id}-bantuan` : undefined,
});

function Bingkai({ id, label, galat, bantuan, children }: Keterangan & { id: string; children: React.ReactNode }) {
  return (
    <div className="isian">
      <label htmlFor={id}>{label}</label>
      {children}
      {bantuan && !galat && <small id={`${id}-bantuan`}>{bantuan}</small>}
      <GalatIsian id={`${id}-galat`} kode={galat} />
    </div>
  );
}

export function Isian({ label, galat, bantuan, ...input }: Keterangan & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const isi = { label, galat, bantuan };
  return (
    <Bingkai id={id} {...isi}>
      <input {...aria(id, isi)} {...input} />
    </Bingkai>
  );
}

export function IsianPanjang({ label, galat, bantuan, ...area }: Keterangan & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const isi = { label, galat, bantuan };
  return (
    <Bingkai id={id} {...isi}>
      <textarea rows={2} {...aria(id, isi)} {...area} />
    </Bingkai>
  );
}

// Tidak dikendalikan state: nilainya hanya dibaca dari FormData.
export function IsianSandi({ label, galat, bantuan, ...input }: Keterangan & React.InputHTMLAttributes<HTMLInputElement>) {
  const { t } = useBahasa();
  const id = useId();
  const [terlihat, setTerlihat] = useState(false);
  const isi = { label, galat, bantuan };
  const Ikon = terlihat ? EyeSlashIcon : EyeIcon;
  return (
    <Bingkai id={id} {...isi}>
      <span className="barisSandi">
        <input
          {...aria(id, isi)}
          name="sandi"
          type={terlihat ? "text" : "password"}
          maxLength={BATAS.sandiMaks}
          autoCapitalize="none"
          spellCheck={false}
          {...input}
        />
        <button
          type="button"
          className="garis"
          aria-pressed={terlihat}
          aria-label={t("Tampilkan sandi", "Show password")}
          onClick={() => setTerlihat(!terlihat)}
        >
          <Ikon size={20} weight="bold" aria-hidden />
        </button>
      </span>
    </Bingkai>
  );
}

type PropsPilihan<K extends string> = {
  judul: string;
  opsi: readonly (readonly [K, string])[];
  nilai: string;
  pilih: (kode: K) => void;
  galat?: KodeGalat;
  terkunci?: boolean;
  alasan?: string;
};

// Saat terkunci, hanya pilihan yang sedang aktif yang tetap menyala.
export function Pilihan<K extends string>({ judul, opsi, nilai, pilih, galat, terkunci, alasan }: PropsPilihan<K>) {
  const id = useId();
  return (
    <fieldset className="pilihan" data-galat={galat ? true : undefined} aria-describedby={galat ? `${id}-galat` : alasan}>
      <legend>{judul}</legend>
      <div>
        {opsi.map(([kode, teks]) => (
          <label key={kode}>
            <input type="radio" name={id} checked={nilai === kode} disabled={terkunci && nilai !== kode} onChange={() => pilih(kode)} />
            {teks}
          </label>
        ))}
      </div>
      <GalatIsian id={`${id}-galat`} kode={galat} />
    </fieldset>
  );
}
