-- Skema SQLite. Dipasang oleh `npm run setup`.
-- Waktu disimpan sebagai teks ISO 8601 UTC, boolean sebagai 0/1.

-- Kredensial untuk staf dan pelanggan. Staf masuk dengan staf.pengguna, jadi emailnya kosong.
create table akun (
  id text primary key default (lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(6)))),
  email text unique check (email = lower(email)),
  sandi_hash text not null
);

-- Sesi masuk. Yang disimpan hanya hash token di cookie.
create table sesi_masuk (
  token_hash text primary key,
  akun_id text not null references akun (id) on delete cascade,
  kedaluwarsa text not null
);

create index sesi_masuk_akun on sesi_masuk (akun_id);

create table staf (
  id text primary key references akun (id) on delete cascade,
  nama text not null check (trim(nama) <> ''),
  pengguna text not null unique check (pengguna <> '' and pengguna = lower(pengguna) and instr(pengguna, ' ') = 0),
  peran text not null check (peran in ('admin', 'pelayan', 'dapur')),
  aktif integer not null default 1 check (aktif in (0, 1))
);

create table menu (
  kode text primary key check (kode <> ''),
  nama_id text not null check (trim(nama_id) <> ''),
  nama_en text not null check (trim(nama_en) <> ''),
  ket_id text not null default '',
  ket_en text not null default '',
  harga integer not null check (harga > 0),
  kategori text not null check (kategori in ('makanan', 'minuman', 'dessert')),
  sub text,
  jenis text,
  foto text,
  habis integer not null default 0 check (habis in (0, 1)),
  dihapus_pada text
);

create table meja (
  no integer primary key check (no > 0),
  kode_qr text not null unique default (lower(hex(randomblob(16)))) check (length(kode_qr) >= 32)
);

create table sesi (
  id text primary key default (lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(6)))),
  jenis text not null check (jenis in ('dine_in', 'take_away')),
  meja_no integer references meja (no),
  kode_qr text unique check (length(kode_qr) >= 32),
  pax integer,
  panggilan text check (panggilan in ('bantuan', 'bill', 'tambah')),
  cara_bayar text check (cara_bayar in ('tunai', 'kartu')),
  dibuka_oleh text not null references staf (id),
  dibuka_pada text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ditutup_pada text,
  alasan_tutup text,
  constraint sesi_bentuk_jenis check (
    (jenis = 'dine_in' and meja_no is not null and kode_qr is null and pax is not null and pax between 1 and 8)
    or (jenis = 'take_away' and meja_no is null and kode_qr is not null and (pax is null or pax = 1))
  ),
  constraint sesi_alasan_hanya_jika_tutup check (alasan_tutup is null or ditutup_pada is not null)
);

create unique index sesi_satu_terbuka_per_meja on sesi (meja_no) where ditutup_pada is null;
create index sesi_terbuka on sesi (dibuka_pada) where ditutup_pada is null;

create table tamu (
  id text primary key default (lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(6)))),
  sesi_id text not null references sesi (id) on delete cascade,
  nama text not null check (nama = trim(nama) and length(nama) between 1 and 20),
  token_hash text not null unique,
  dibuat_pada text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  unique (id, sesi_id)
);

create unique index tamu_nama_unik_per_sesi on tamu (sesi_id, lower(nama));

create table pembayaran (
  id text primary key default (lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(6)))),
  sesi_id text not null references sesi (id),
  metode text not null check (metode in ('qris', 'tunai', 'kartu')),
  jumlah integer not null check (jumlah > 0),
  status text not null default 'menunggu' check (status in ('menunggu', 'lunas', 'gagal', 'kedaluwarsa')),
  kode_transaksi text unique,
  diterima_oleh text references staf (id),
  dibuat_pada text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  lunas_pada text,
  unique (id, sesi_id),
  constraint pembayaran_kode_hanya_qris check (metode = 'qris' or kode_transaksi is null),
  constraint pembayaran_waktu_lunas check ((status = 'lunas') = (lunas_pada is not null)),
  constraint pembayaran_penerima check (metode = 'qris' or status <> 'lunas' or diterima_oleh is not null)
);

create index pembayaran_sesi on pembayaran (sesi_id);
create unique index pembayaran_satu_menunggu on pembayaran (sesi_id) where status = 'menunggu';
create index pembayaran_lunas on pembayaran (lunas_pada) where status = 'lunas';

create table pesanan (
  nomor integer primary key autoincrement,
  id text not null unique default (lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(6)))),
  sesi_id text not null references sesi (id),
  tamu_id text,
  atas_nama text not null check (trim(atas_nama) <> ''),
  status text not null default 'baru' check (status in ('baru', 'dimasak', 'siap', 'diantar')),
  catatan text check (length(catatan) <= 120),
  dibuat_pada text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  -- Pesanan lunas hanya jika pembayaran yang ditunjuk berstatus 'lunas'.
  pembayaran_id text,
  foreign key (tamu_id, sesi_id) references tamu (id, sesi_id),
  foreign key (pembayaran_id, sesi_id) references pembayaran (id, sesi_id)
);

create index pesanan_sesi on pesanan (sesi_id);
create index pesanan_aktif on pesanan (dibuat_pada) where status <> 'diantar';
create index pesanan_pembayaran on pesanan (pembayaran_id);

create table item_pesanan (
  id integer primary key autoincrement,
  pesanan_id text not null references pesanan (id) on delete cascade,
  menu_kode text not null references menu (kode),
  nama_id text not null,
  nama_en text not null,
  harga integer not null check (harga > 0),
  jumlah integer not null check (jumlah > 0),
  catatan text check (length(catatan) <= 80)
);

create index item_pesanan_pesanan on item_pesanan (pesanan_id);

-- Akun pelanggan opsional. Nomor HP dienkripsi oleh server (AES-256-GCM) sebelum disimpan.
create table pelanggan (
  id text primary key references akun (id) on delete cascade,
  nama text not null check (nama = trim(nama) and length(nama) between 1 and 60),
  telepon_terenkripsi text not null check (telepon_terenkripsi <> ''),
  dibuat_pada text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Harus selalu ada admin aktif.
create trigger staf_admin_terakhir_ubah before update on staf
when old.peran = 'admin' and old.aktif = 1 and (new.peran <> 'admin' or new.aktif = 0)
  and not exists (select 1 from staf where id <> old.id and peran = 'admin' and aktif = 1)
begin select raise(abort, 'admin_terakhir'); end;

create trigger staf_admin_terakhir_hapus before delete on staf
when old.peran = 'admin' and old.aktif = 1
  and not exists (select 1 from staf where id <> old.id and peran = 'admin' and aktif = 1)
begin select raise(abort, 'admin_terakhir'); end;

create trigger meja_kode_tetap before update of kode_qr on meja
when new.kode_qr is not old.kode_qr
begin select raise(abort, 'kode_qr_tetap'); end;

create trigger sesi_meja_ada before insert on sesi
when new.meja_no is not null and not exists (select 1 from meja where no = new.meja_no)
begin select raise(abort, 'meja_tidak_ada'); end;

create trigger sesi_kode_tetap before update of kode_qr on sesi
when new.kode_qr is not old.kode_qr
begin select raise(abort, 'kode_qr_tetap'); end;

create trigger sesi_pax before update of pax on sesi
when coalesce(new.pax, 1) < (select count(*) from tamu where sesi_id = new.id)
begin select raise(abort, 'pax_di_bawah_jumlah_tamu'); end;

create trigger tamu_sesi_terbuka before insert on tamu
begin
  select raise(abort, 'sesi_tidak_ada') where not exists (select 1 from sesi where id = new.sesi_id);
  select raise(abort, 'sesi_tertutup') where exists (select 1 from sesi where id = new.sesi_id and ditutup_pada is not null);
  select raise(abort, 'sesi_penuh')
  where (select count(*) from tamu where sesi_id = new.sesi_id) >= (select coalesce(pax, 1) from sesi where id = new.sesi_id);
end;

create trigger pesanan_sesi_terbuka before insert on pesanan
begin
  select raise(abort, 'sesi_tidak_ada') where not exists (select 1 from sesi where id = new.sesi_id);
  select raise(abort, 'sesi_tertutup') where exists (select 1 from sesi where id = new.sesi_id and ditutup_pada is not null);
  select raise(abort, 'take_away_satu_pesanan')
  where exists (select 1 from sesi where id = new.sesi_id and jenis = 'take_away')
    and exists (select 1 from pesanan where sesi_id = new.sesi_id);
end;

create trigger pembayaran_lunas_final before update of status on pembayaran
when old.status = 'lunas' and new.status <> 'lunas'
begin select raise(abort, 'pembayaran_lunas_final'); end;

create view v_pesanan as
select
  p.id, p.nomor, p.sesi_id, p.tamu_id, p.atas_nama, p.status, p.catatan, p.dibuat_pada, p.pembayaran_id,
  s.jenis, s.meja_no, s.ditutup_pada as sesi_ditutup_pada,
  coalesce(b.status = 'lunas', 0) as lunas,
  coalesce((select sum(i.harga * i.jumlah) from item_pesanan i where i.pesanan_id = p.id), 0) as total
from pesanan p
join sesi s on s.id = p.sesi_id
left join pembayaran b on b.id = p.pembayaran_id;

create view v_pesanan_dapur as
select * from v_pesanan
where sesi_ditutup_pada is null
  and status <> 'diantar'
  and (jenis = 'dine_in' or lunas);
