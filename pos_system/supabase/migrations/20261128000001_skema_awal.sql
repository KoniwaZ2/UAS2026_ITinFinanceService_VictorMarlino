-- Butuh PostgreSQL 15 atau lebih baru. Trigger penguncian mengandalkan isolasi READ COMMITTED (bawaan).

create function public.kode_acak() returns text
language sql volatile set search_path = ''
as $$ select replace(gen_random_uuid()::text, '-', '') $$;

create table public.staf (
  id uuid primary key references auth.users (id) on delete cascade,
  nama text not null check (btrim(nama) <> ''),
  pengguna text not null unique check (pengguna <> '' and pengguna = lower(pengguna) and pengguna !~ '\s'),
  peran text not null check (peran in ('admin', 'pelayan', 'dapur')),
  aktif boolean not null default true
);

create table public.menu (
  kode text primary key default gen_random_uuid()::text check (kode <> ''),
  nama_id text not null check (btrim(nama_id) <> ''),
  nama_en text not null check (btrim(nama_en) <> ''),
  ket_id text not null default '',
  ket_en text not null default '',
  harga integer not null check (harga > 0),
  kategori text not null check (kategori in ('makanan', 'minuman', 'dessert')),
  sub text,
  jenis text,
  foto text,
  habis boolean not null default false,
  dihapus_pada timestamptz
);

create table public.meja (
  no smallint primary key check (no > 0),
  kode_qr text not null unique default public.kode_acak() check (length(kode_qr) >= 32)
);

create table public.sesi (
  id uuid primary key default gen_random_uuid(),
  jenis text not null check (jenis in ('dine_in', 'take_away')),
  meja_no smallint references public.meja (no),
  kode_qr text unique check (length(kode_qr) >= 32),
  pax smallint,
  panggilan text check (panggilan in ('bantuan', 'bill', 'tambah')),
  cara_bayar text check (cara_bayar in ('tunai', 'kartu')),
  dibuka_oleh uuid not null references public.staf (id),
  dibuka_pada timestamptz not null default now(),
  ditutup_pada timestamptz,
  alasan_tutup text,
  constraint sesi_bentuk_jenis check (
    (jenis = 'dine_in' and meja_no is not null and kode_qr is null and pax is not null and pax between 1 and 8)
    or (jenis = 'take_away' and meja_no is null and kode_qr is not null and (pax is null or pax = 1))
  ),
  constraint sesi_alasan_hanya_jika_tutup check (alasan_tutup is null or ditutup_pada is not null)
);

create unique index sesi_satu_terbuka_per_meja on public.sesi (meja_no) where ditutup_pada is null;
create index sesi_terbuka on public.sesi (dibuka_pada) where ditutup_pada is null;

create table public.tamu (
  id uuid primary key default gen_random_uuid(),
  sesi_id uuid not null references public.sesi (id) on delete cascade,
  nama text not null check (nama = btrim(nama) and length(nama) between 1 and 20),
  token_hash text not null unique,
  dibuat_pada timestamptz not null default now(),
  unique (id, sesi_id)
);

create unique index tamu_nama_unik_per_sesi on public.tamu (sesi_id, lower(nama));

create table public.pembayaran (
  id uuid primary key default gen_random_uuid(),
  sesi_id uuid not null references public.sesi (id),
  metode text not null check (metode in ('qris', 'tunai', 'kartu')),
  jumlah integer not null check (jumlah > 0),
  status text not null default 'menunggu' check (status in ('menunggu', 'lunas', 'gagal', 'kedaluwarsa')),
  midtrans_order_id text unique,
  diterima_oleh uuid references public.staf (id),
  dibuat_pada timestamptz not null default now(),
  lunas_pada timestamptz,
  unique (id, sesi_id),
  constraint pembayaran_midtrans_hanya_qris check (metode = 'qris' or midtrans_order_id is null),
  constraint pembayaran_waktu_lunas check ((status = 'lunas') = (lunas_pada is not null)),
  constraint pembayaran_penerima check (metode = 'qris' or status <> 'lunas' or diterima_oleh is not null)
);

create index pembayaran_sesi on public.pembayaran (sesi_id);
create unique index pembayaran_satu_menunggu on public.pembayaran (sesi_id) where status = 'menunggu';
create index pembayaran_lunas on public.pembayaran (lunas_pada) where status = 'lunas';

create table public.pesanan (
  id uuid primary key default gen_random_uuid(),
  nomor integer generated always as identity unique,
  sesi_id uuid not null references public.sesi (id),
  tamu_id uuid,
  atas_nama text not null check (btrim(atas_nama) <> ''),
  status text not null default 'baru' check (status in ('baru', 'dimasak', 'siap', 'diantar')),
  catatan text check (length(catatan) <= 120),
  dibuat_pada timestamptz not null default now(),
  -- Pesanan lunas hanya jika pembayaran yang ditunjuk berstatus 'lunas'.
  pembayaran_id uuid,
  foreign key (tamu_id, sesi_id) references public.tamu (id, sesi_id) on delete set null (tamu_id),
  foreign key (pembayaran_id, sesi_id) references public.pembayaran (id, sesi_id)
);

create index pesanan_sesi on public.pesanan (sesi_id);
create index pesanan_aktif on public.pesanan (dibuat_pada) where status <> 'diantar';
create index pesanan_pembayaran on public.pesanan (pembayaran_id);

create table public.item_pesanan (
  id integer generated always as identity primary key,
  pesanan_id uuid not null references public.pesanan (id) on delete cascade,
  menu_kode text not null references public.menu (kode),
  nama_id text not null,
  nama_en text not null,
  harga integer not null check (harga > 0),
  jumlah integer not null check (jumlah > 0),
  catatan text check (length(catatan) <= 80)
);

create index item_pesanan_pesanan on public.item_pesanan (pesanan_id);

-- security definer: penghapusan dari auth.users dijalankan peran yang tidak bisa membaca staf.
create function public.jaga_admin_terakhir() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.peran = 'admin' and old.aktif
     and (tg_op = 'DELETE' or new.peran <> 'admin' or not new.aktif) then
    perform pg_advisory_xact_lock(hashtext('public.staf.admin'));
    if not exists (select 1 from public.staf where id <> old.id and peran = 'admin' and aktif) then
      raise exception 'admin_terakhir';
    end if;
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end $$;

create trigger staf_admin_terakhir before update or delete on public.staf
for each row execute function public.jaga_admin_terakhir();

create function public.jaga_kode_meja() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.kode_qr is distinct from old.kode_qr then
    raise exception 'kode_qr_tetap';
  end if;
  return new;
end $$;

create trigger meja_kode_tetap before update on public.meja
for each row execute function public.jaga_kode_meja();

create function public.jaga_sesi() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.jenis = 'take_away' and new.kode_qr is null then
      new.kode_qr := public.kode_acak();
    end if;
    return new;
  end if;
  if new.kode_qr is distinct from old.kode_qr then
    raise exception 'kode_qr_tetap';
  end if;
  if new.pax is distinct from old.pax
     and coalesce(new.pax, 1) < (select count(*) from public.tamu where sesi_id = new.id) then
    raise exception 'pax_di_bawah_jumlah_tamu';
  end if;
  return new;
end $$;

create trigger sesi_jaga before insert or update on public.sesi
for each row execute function public.jaga_sesi();

create function public.jaga_tamu() returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_sesi public.sesi;
begin
  -- Kunci baris sesi agar tamu yang bergabung bersamaan dihitung bergantian.
  select * into v_sesi from public.sesi where id = new.sesi_id for no key update;
  if not found then
    raise exception 'sesi_tidak_ada';
  end if;
  if v_sesi.ditutup_pada is not null then
    raise exception 'sesi_tertutup';
  end if;
  if (select count(*) from public.tamu where sesi_id = new.sesi_id and id <> new.id) >= coalesce(v_sesi.pax, 1) then
    raise exception 'sesi_penuh';
  end if;
  return new;
end $$;

create trigger tamu_jaga before insert or update of sesi_id on public.tamu
for each row execute function public.jaga_tamu();

create function public.jaga_pesanan() returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_sesi public.sesi;
begin
  select * into v_sesi from public.sesi where id = new.sesi_id for no key update;
  if not found then
    raise exception 'sesi_tidak_ada';
  end if;
  if v_sesi.ditutup_pada is not null then
    raise exception 'sesi_tertutup';
  end if;
  if v_sesi.jenis = 'take_away'
     and exists (select 1 from public.pesanan where sesi_id = new.sesi_id and id <> new.id) then
    raise exception 'take_away_satu_pesanan';
  end if;
  return new;
end $$;

create trigger pesanan_jaga before insert or update of sesi_id on public.pesanan
for each row execute function public.jaga_pesanan();

create function public.jaga_pembayaran() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and old.status = 'lunas' and new.status <> 'lunas' then
    raise exception 'pembayaran_lunas_final';
  end if;
  if new.status = 'lunas' and new.lunas_pada is null then
    new.lunas_pada := now();
  end if;
  return new;
end $$;

create trigger pembayaran_jaga before insert or update on public.pembayaran
for each row execute function public.jaga_pembayaran();

-- Menagih semua pesanan sesi yang belum tertutup. Tunai dan kartu langsung lunas, QRIS menunggu.
create function public.buat_pembayaran(
  p_sesi_id uuid,
  p_metode text,
  p_diterima_oleh uuid default null,
  p_midtrans_order_id text default null,
  p_jumlah_diharapkan integer default null
) returns public.pembayaran
language plpgsql set search_path = ''
as $$
declare
  v_ditutup timestamptz;
  v_jumlah integer;
  v_bayar public.pembayaran;
begin
  select ditutup_pada into v_ditutup from public.sesi where id = p_sesi_id for no key update;
  if not found then
    raise exception 'sesi_tidak_ada';
  end if;
  if v_ditutup is not null then
    raise exception 'sesi_tertutup';
  end if;

  perform 1 from public.pembayaran where sesi_id = p_sesi_id for update;
  if exists (select 1 from public.pembayaran where sesi_id = p_sesi_id and status = 'menunggu') then
    raise exception 'pembayaran_menunggu';
  end if;

  select coalesce(sum(i.harga * i.jumlah), 0) into v_jumlah
  from public.pesanan p
  join public.item_pesanan i on i.pesanan_id = p.id
  left join public.pembayaran b on b.id = p.pembayaran_id
  where p.sesi_id = p_sesi_id and (b.id is null or b.status in ('gagal', 'kedaluwarsa'));

  if v_jumlah = 0 then
    raise exception 'tagihan_kosong';
  end if;
  if p_jumlah_diharapkan is not null and p_jumlah_diharapkan <> v_jumlah then
    raise exception 'jumlah_berubah';
  end if;

  insert into public.pembayaran (sesi_id, metode, jumlah, status, midtrans_order_id, diterima_oleh)
  values (
    p_sesi_id, p_metode, v_jumlah,
    case when p_metode = 'qris' then 'menunggu' else 'lunas' end,
    p_midtrans_order_id, p_diterima_oleh
  )
  returning * into v_bayar;

  update public.pesanan p set pembayaran_id = v_bayar.id
  where p.sesi_id = p_sesi_id
    and exists (select 1 from public.item_pesanan i where i.pesanan_id = p.id)
    and not exists (
      select 1 from public.pembayaran b
      where b.id = p.pembayaran_id and b.status in ('menunggu', 'lunas') and b.id <> v_bayar.id
    );

  return v_bayar;
end $$;

create view public.v_pesanan with (security_invoker = true) as
select
  p.id, p.nomor, p.sesi_id, p.tamu_id, p.atas_nama, p.status, p.catatan, p.dibuat_pada, p.pembayaran_id,
  s.jenis, s.meja_no, s.ditutup_pada as sesi_ditutup_pada,
  coalesce(b.status = 'lunas', false) as lunas,
  coalesce((select sum(i.harga * i.jumlah) from public.item_pesanan i where i.pesanan_id = p.id), 0)::integer as total
from public.pesanan p
join public.sesi s on s.id = p.sesi_id
left join public.pembayaran b on b.id = p.pembayaran_id;

create view public.v_pesanan_dapur with (security_invoker = true) as
select * from public.v_pesanan
where sesi_ditutup_pada is null
  and status <> 'diantar'
  and (jenis = 'dine_in' or lunas);

-- Tanpa policy: anon dan authenticated tidak mendapat akses. Server memakai pemilik tabel.
alter table public.staf enable row level security;
alter table public.menu enable row level security;
alter table public.meja enable row level security;
alter table public.sesi enable row level security;
alter table public.tamu enable row level security;
alter table public.pembayaran enable row level security;
alter table public.pesanan enable row level security;
alter table public.item_pesanan enable row level security;

revoke all on
  public.staf, public.menu, public.meja, public.sesi, public.tamu,
  public.pembayaran, public.pesanan, public.item_pesanan,
  public.v_pesanan, public.v_pesanan_dapur
from anon, authenticated;

revoke all on sequence public.pesanan_nomor_seq, public.item_pesanan_id_seq from anon, authenticated;

revoke execute on function
  public.kode_acak(),
  public.jaga_admin_terakhir(),
  public.jaga_kode_meja(),
  public.jaga_sesi(),
  public.jaga_tamu(),
  public.jaga_pesanan(),
  public.jaga_pembayaran(),
  public.buat_pembayaran(uuid, text, uuid, text, integer)
from public, anon, authenticated;
