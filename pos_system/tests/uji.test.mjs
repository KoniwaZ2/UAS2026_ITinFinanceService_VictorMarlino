// Lima uji otomatis. Jalankan: npm test
// Uji 4 dan 5 memakai berkas database sementara yang dihapus sesudahnya; data aplikasi tidak tersentuh.
import assert from "node:assert/strict";
import { createDecipheriv, randomBytes } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";

// Agar berkas .ts aplikasi bisa diimpor langsung oleh Node.
registerHooks({
  resolve(nama, konteks, lanjut) {
    if (nama === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    const tanpaAkhiran = nama.startsWith(".") && konteks.parentURL?.endsWith(".ts") && !/\.\w+$/.test(nama);
    return lanjut(tanpaAkhiran ? `${nama}.ts` : nama, konteks);
  },
});

const folderUji = await mkdtemp(path.join(tmpdir(), "uji-pos-"));
process.env.DB_BERKAS = path.join(folderUji, "uji.db");

const { enkripsi } = await import("../src/lib/enkripsi.ts");
const { hashSandi, cocokSandi } = await import("../src/lib/sandi.ts");
const { periksaPesanan } = await import("../src/lib/validasi.ts");
const { buatPembayaran } = await import("../src/lib/tagihan.ts");

test("1. nomor HP tersimpan terenkripsi dan hanya terbuka dengan kuncinya", () => {
  const kunci = randomBytes(32);
  const nomor = "081234567890";
  const simpanan = enkripsi(nomor, kunci);
  assert.ok(!simpanan.includes(nomor));
  assert.notEqual(enkripsi(nomor, kunci), simpanan, "hasil enkripsi harus acak");

  const buka = (pakai) => {
    const [iv, tag, isi] = simpanan.split(".").map((b) => Buffer.from(b, "base64"));
    const pembuka = createDecipheriv("aes-256-gcm", pakai, iv);
    pembuka.setAuthTag(tag);
    return Buffer.concat([pembuka.update(isi), pembuka.final()]).toString("utf8");
  };
  assert.equal(buka(kunci), nomor);
  assert.throws(() => buka(randomBytes(32)), "kunci lain tidak boleh bisa membuka");
});

test("2. sandi di-hash, sandi benar cocok dan sandi salah ditolak", async () => {
  const simpanan = await hashSandi("rahasia123");
  assert.ok(!simpanan.includes("rahasia123"));
  assert.equal(await cocokSandi("rahasia123", simpanan), true);
  assert.equal(await cocokSandi("rahasia124", simpanan), false);
});

test("3. pesanan kosong atau jumlah tidak wajar ditolak", () => {
  assert.deepEqual(periksaPesanan({ item: [] }), { galat: "pesanan_kosong" });
  for (const jumlah of [0, -1, 1.5, 1000]) {
    assert.deepEqual(periksaPesanan({ item: [{ kode: "MKN-001", jumlah }] }), { galat: "jumlah_tidak_valid" });
  }
  assert.ok("data" in periksaPesanan({ item: [{ kode: "MKN-001", jumlah: 2 }] }));
});

describe("pembayaran", () => {
  let sql, pembayaran, stafId;

  before(async () => {
    ({ sql } = await import("../src/lib/db.ts"));
    for (const berkas of ["skema.sql", "data_awal.sql"]) {
      sql.berkas(await readFile(new URL(`../db/${berkas}`, import.meta.url), "utf8"));
    }
    pembayaran = await import("../src/lib/pembayaran.ts");
    [{ id: stafId }] = await sql`insert into akun (sandi_hash) values ('-') returning id`;
    await sql`insert into staf (id, nama, pengguna, peran) values (${stafId}, 'Uji', 'uji', 'admin')`;
  });

  after(async () => {
    sql?.end();
    await rm(folderUji, { recursive: true, force: true });
  });

  // Meja dengan satu pesanan: 2 x Rp24.000 + 1 x Rp6.000.
  async function mejaDenganPesanan(meja) {
    const [{ id }] = await sql`
      insert into sesi (jenis, meja_no, pax, dibuka_oleh) values ('dine_in', ${meja}, 2, ${stafId}) returning id
    `;
    const [pesanan] = await sql`insert into pesanan (sesi_id, atas_nama) values (${id}, 'Budi') returning id`;
    await sql`
      insert into item_pesanan (pesanan_id, menu_kode, nama_id, nama_en, harga, jumlah) values
        (${pesanan.id}, 'MKN-001', 'Ayam', 'Chicken', 24000, 2),
        (${pesanan.id}, 'MNM-001', 'Es Teh', 'Iced Tea', 6000, 1)
    `;
    return id;
  }
  const tutup = (sesiId) => sql.begin((tx) => pembayaran.tutupBilaSelesai(tx, sesiId));

  test("4. total tagihan sama dengan jumlah item pesanan", async () => {
    const sesiId = await mejaDenganPesanan(1);
    const bayarTunai = (jumlahDiharapkan) =>
      sql.begin((tx) => buatPembayaran(tx, { sesiId, metode: "tunai", diterimaOleh: stafId, jumlahDiharapkan }));
    await assert.rejects(bayarTunai(50000), { message: "jumlah_berubah" });
    assert.equal(await bayarTunai(54000), 54000);
    const [bayar] = await sql`select jumlah, status from pembayaran where sesi_id = ${sesiId}`;
    assert.equal(bayar.jumlah, 54000);
    assert.equal(bayar.status, "lunas");
  });

  test("5. meja tidak ditutup sebelum pesanan lunas dan diantar", async () => {
    const sesiId = await mejaDenganPesanan(2);
    assert.equal(await tutup(sesiId), false, "belum dibayar dan belum diantar");

    assert.deepEqual(await pembayaran.mulaiQrisSesi(sesiId), { ok: true });
    assert.equal((await pembayaran.sinkronQris(sesiId)).jumlah, 54000);
    assert.deepEqual(await pembayaran.konfirmasiQrisSesi(sesiId), { ok: true });
    assert.equal(await tutup(sesiId), false, "sudah dibayar tetapi belum diantar");

    await sql`update pesanan set status = 'diantar' where sesi_id = ${sesiId}`;
    assert.equal(await tutup(sesiId), true);
  });
});
