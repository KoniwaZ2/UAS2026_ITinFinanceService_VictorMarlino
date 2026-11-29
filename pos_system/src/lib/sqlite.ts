// Lapisan tipis di atas SQLite bawaan Node: sql`...`, sql.begin(), dan sql(objek|daftar|nama).
// Dipakai juga oleh scripts/, jadi hanya boleh mengimpor modul bawaan Node.
import { AsyncLocalStorage } from "node:async_hooks";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

export const berkasDb = () => process.env.DB_BERKAS ?? path.join(process.cwd(), "data", "ayam-kremes.db");

// SQLite tidak punya tipe boolean, waktu, atau JSON, jadi dikembalikan berdasarkan nama kolom.
const BOOLEAN = new Set(["habis", "aktif", "lunas", "milikSaya", "tutup", "dibayar", "menunggu"]);
const WAKTU = new Set(["dibuat_pada", "dibuka_pada", "ditutup_pada", "lunas_pada", "dihapus_pada", "sesi_ditutup_pada", "kedaluwarsa"]);
const JSON_TEKS = new Set(["item", "tamu"]);

function pulihkan(baris: Record<string, unknown>) {
  const hasil: Record<string, unknown> = { ...baris };
  for (const [kolom, nilai] of Object.entries(hasil)) {
    if (nilai === null) continue;
    if (BOOLEAN.has(kolom)) hasil[kolom] = Boolean(nilai);
    else if (WAKTU.has(kolom)) hasil[kolom] = new Date(nilai as string);
    else if (JSON_TEKS.has(kolom)) hasil[kolom] = JSON.parse(nilai as string);
  }
  return hasil;
}

// now() ditulis ulang ke fungsi SQLite. Jam tidak boleh dibaca dari JavaScript saat render:
// Next.js (cacheComponents) menolaknya.
const SEKARANG = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

const nilaiSql = (v: unknown): SQLInputValue =>
  typeof v === "boolean" ? Number(v) : v instanceof Date ? v.toISOString() : (v as SQLInputValue);

const kutip = (nama: string) => `"${nama.replace(/"/g, '""')}"`;

// Kode galat disamakan dengan yang diperiksa aplikasi: 23505 berarti nilai kembar.
const INDEKS_KOLOM: Record<string, string> = { "sesi.meja_no": "sesi_satu_terbuka_per_meja" };

function terjemahkan(e: unknown) {
  const galat = e as Error & { code?: string; constraint_name?: string };
  const kembar = /^UNIQUE constraint failed: (?:index '(\w+)'|([\w.]+))/.exec(galat.message);
  if (kembar) {
    galat.code = "23505";
    galat.constraint_name = kembar[1] ?? INDEKS_KOLOM[kembar[2]] ?? kembar[2];
  }
  return galat;
}

class Bantuan {
  isi: unknown;
  constructor(isi: unknown) {
    this.isi = isi;
  }

  susun(sebelum: string, parameter: SQLInputValue[]): string {
    const tanya = (v: unknown) => (parameter.push(nilaiSql(v)), "?");
    const { isi } = this;
    if (typeof isi === "string") return kutip(isi);
    const daftar = (Array.isArray(isi) ? isi : [isi]) as unknown[];
    if (typeof daftar[0] !== "object") return `(${daftar.map(tanya).join(", ")})`;
    const baris = daftar as Record<string, unknown>[];
    const kolom = Object.keys(baris[0]);
    if (/\bset\s*$/i.test(sebelum)) return kolom.map((k) => `${kutip(k)} = ${tanya(baris[0][k])}`).join(", ");
    const nilai = baris.map((b) => `(${kolom.map((k) => tanya(b[k])).join(", ")})`).join(", ");
    return `(${kolom.map(kutip).join(", ")}) values ${nilai}`;
  }
}

export type Hasil<T> = T & { count: number };

// Kueri baru dijalankan saat di-await, dan bisa disisipkan ke kueri lain.
export class Kueri<T> implements PromiseLike<Hasil<T>> {
  basis: Basis;
  bagian: readonly string[];
  nilai: unknown[];
  constructor(basis: Basis, bagian: readonly string[], nilai: unknown[]) {
    this.basis = basis;
    this.bagian = bagian;
    this.nilai = nilai;
  }

  susun(parameter: SQLInputValue[]): string {
    return this.bagian.reduce((teks, potongan, i) => {
      if (i === 0) return potongan;
      const v = this.nilai[i - 1];
      if (v instanceof Kueri) teks += v.susun(parameter);
      else if (v instanceof Bantuan) teks += v.susun(teks, parameter);
      else {
        parameter.push(nilaiSql(v));
        teks += "?";
      }
      return teks + potongan;
    }, "");
  }

  then<A = Hasil<T>, B = never>(
    berhasil?: ((hasil: Hasil<T>) => A | PromiseLike<A>) | null,
    gagal?: ((alasan: unknown) => B | PromiseLike<B>) | null,
  ) {
    return this.basis.jalankan<T>(this).then(berhasil, gagal);
  }
}

class Basis {
  private db?: DatabaseSync;
  private antrean: Promise<unknown> = Promise.resolve();
  private transaksi = new AsyncLocalStorage<boolean>();

  buka() {
    if (this.db) return this.db;
    const berkas = berkasDb();
    mkdirSync(path.dirname(berkas), { recursive: true });
    const db = new DatabaseSync(berkas);
    db.exec("pragma busy_timeout = 5000; pragma journal_mode = wal; pragma foreign_keys = on;");
    return (this.db = db);
  }

  tutup() {
    this.db?.close();
    this.db = undefined;
  }

  // Satu koneksi dipakai bergantian, agar kueri lain tidak menyusup ke transaksi yang sedang berjalan.
  private giliran<T>(kerja: () => T | Promise<T>): Promise<T> {
    if (this.transaksi.getStore()) return Promise.resolve().then(kerja);
    const hasil = this.antrean.then(kerja);
    this.antrean = hasil.catch(() => {});
    return hasil;
  }

  jalankan<T>(kueri: Kueri<T>): Promise<Hasil<T>> {
    return this.giliran(() => {
      const parameter: SQLInputValue[] = [];
      const teks = kueri.susun(parameter).replaceAll("now()", SEKARANG);
      try {
        const pernyataan = this.buka().prepare(teks);
        if (pernyataan.columns().length) {
          const baris = pernyataan.all(...parameter).map((b) => pulihkan(b as Record<string, unknown>));
          return Object.assign(baris, { count: baris.length }) as unknown as Hasil<T>;
        }
        return Object.assign([], { count: Number(pernyataan.run(...parameter).changes) }) as unknown as Hasil<T>;
      } catch (e) {
        throw terjemahkan(e);
      }
    });
  }

  mulai<T>(kerja: () => Promise<T>): Promise<T> {
    return this.giliran(async () => {
      const db = this.buka();
      db.exec("begin immediate");
      try {
        const hasil = await this.transaksi.run(true, kerja);
        db.exec("commit");
        return hasil;
      } catch (e) {
        db.exec("rollback");
        throw terjemahkan(e);
      }
    });
  }
}

export interface TransactionSql {
  <T = Record<string, unknown>[]>(bagian: TemplateStringsArray, ...nilai: unknown[]): Kueri<T>;
  (isi: string | object): Bantuan;
}

export interface Sql extends TransactionSql {
  begin<T>(kerja: (tx: TransactionSql) => Promise<T>): Promise<T>;
  // Menjalankan banyak pernyataan sekaligus, untuk berkas skema.
  berkas(isi: string): void;
  end(): void;
}

export function buatSql(): Sql {
  const basis = new Basis();
  const sql = ((pertama: unknown, ...nilai: unknown[]) =>
    Array.isArray(pertama) && "raw" in pertama
      ? new Kueri(basis, pertama as readonly string[], nilai)
      : new Bantuan(pertama)) as Sql;
  sql.begin = (kerja) => basis.mulai(() => kerja(sql));
  sql.berkas = (isi) => basis.buka().exec(isi);
  sql.end = () => basis.tutup();
  return sql;
}
