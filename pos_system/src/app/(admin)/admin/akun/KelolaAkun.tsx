"use client";

import { CaretRightIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import CariSaring, { grup } from "@/src/components/CariSaring";
import { useBahasa } from "@/src/lib/bahasa";
import { mengandung } from "@/src/lib/format";
import type { Peran, Staf } from "@/src/lib/tipe";
import { tidakCocok } from "../tidakCocok";
import { useLembar } from "../useLembar";
import LembarAkun from "./LembarAkun";
import { KODE_PERAN, PERAN } from "./peran";

type Status = "semua" | "aktif" | "mati";

export default function KelolaAkun({ akun, idSaya }: { akun: Staf[]; idSaya: string }) {
  const { bahasa, t } = useBahasa();
  const [cari, setCari] = useState("");
  const [peran, setPeran] = useState<"semua" | Peran>("semua");
  const [status, setStatus] = useState<Status>("semua");
  const { buka, tombolTambah, mulai, selesai } = useLembar();

  const daftar = akun.filter(
    (a) => (peran === "semua" || a.peran === peran) && (status === "semua" || a.aktif === (status === "aktif")) && mengandung([a.nama, a.pengguna], cari),
  );
  const dipilih = akun.find((a) => a.id === buka);
  const semua = ["semua", t("Semua", "All")] as const;

  return (
    <>
      <h2 className="sr-only">{t("Akun", "Accounts")}</h2>
      <CariSaring
        petunjuk={t("Cari nama", "Search name")}
        cari={cari}
        setCari={setCari}
        daftar={[
          grup<"semua" | Peran>(
            t("Peran", "Role"),
            [semua, ...KODE_PERAN.map((k) => [k, PERAN[k][bahasa], akun.filter((a) => a.peran === k).length] as const)],
            peran,
            setPeran,
          ),
          grup<Status>(
            "Status",
            [
              semua,
              ["aktif", t("Aktif", "Active"), akun.filter((a) => a.aktif).length],
              ["mati", t("Nonaktif", "Inactive"), akun.filter((a) => !a.aktif).length],
            ],
            status,
            setStatus,
          ),
        ]}
        hasil={t(`Tampilkan ${daftar.length} akun`, `Show ${daftar.length} ${daftar.length === 1 ? "account" : "accounts"}`)}
        aksi={
          <button
            ref={tombolTambah}
            type="button"
            className="utama tombolTambah"
            aria-label={t("Tambah akun", "Add account")}
            aria-haspopup="dialog"
            onClick={(e) => mulai("baru", e.currentTarget)}
          >
            <PlusIcon size={18} weight="bold" aria-hidden />
            {t("Akun", "Account")}
          </button>
        }
      />

      {daftar.length === 0 && (
        <p className="kosong redup">
          {akun.length
            ? tidakCocok(t, cari, peran !== "semua" || status !== "semua", { id: "akun", en: "accounts" })
            : t("Belum ada akun. Tambahkan akun pertama.", "No accounts yet. Add the first one.")}
        </p>
      )}
      <ul className="daftar">
        {daftar.map((a) => (
          <li key={a.id}>
            <button type="button" aria-haspopup="dialog" onClick={(e) => mulai(a.id, e.currentTarget)}>
              <span className="utamaBaris">
                <strong>{a.nama}</strong>
                <small>{a.pengguna}</small>
              </span>
              <span>{PERAN[a.peran][bahasa]}</span>
              <span className="status" data-status={a.aktif ? undefined : "mati"}>{a.aktif ? t("Aktif", "Active") : t("Nonaktif", "Inactive")}</span>
              <CaretRightIcon size={18} weight="bold" aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      {(buka === "baru" || dipilih) && <LembarAkun key={buka} daftar={akun} akun={dipilih} sendiri={dipilih?.id === idSaya} selesai={selesai} />}
    </>
  );
}
