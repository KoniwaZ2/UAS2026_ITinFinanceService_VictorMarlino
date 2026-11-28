-- Akun pelanggan opsional. Nomor HP dienkripsi oleh server (AES-256-GCM) sebelum disimpan.
create table public.pelanggan (
  id uuid primary key references auth.users (id) on delete cascade,
  nama text not null check (nama = btrim(nama) and length(nama) between 1 and 60),
  telepon_terenkripsi text not null check (telepon_terenkripsi <> ''),
  dibuat_pada timestamptz not null default now()
);

-- Tanpa policy: anon dan authenticated tidak mendapat akses. Server memakai pemilik tabel.
alter table public.pelanggan enable row level security;

revoke all on public.pelanggan from anon, authenticated;
