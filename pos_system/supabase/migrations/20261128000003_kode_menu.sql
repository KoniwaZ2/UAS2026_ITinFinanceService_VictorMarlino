-- Mengganti kode menu lama menjadi MKN-001, MNM-001, DST-001. Gagal utuh bila menu sudah dipakai pesanan.
with awal as (
  select kode, case kategori when 'makanan' then 'MKN' when 'minuman' then 'MNM' else 'DST' end as awalan, nama_id
  from public.menu
),
urut as (
  select a.kode, a.awalan,
    coalesce((select max(split_part(m.kode, '-', 2)::int) from public.menu m where m.kode ~ ('^' || a.awalan || '-[0-9]+$')), 0)
    + row_number() over (
        partition by a.awalan
        order by array_position(array['kremes','bakar','komplit','sop','tempe','tahu','lalapan','esteh','cendol','pisang'], a.kode), a.nama_id
      ) as nomor
  from awal a
  where a.kode !~ '^(MKN|MNM|DST)-[0-9]+$'
)
update public.menu m
set kode = u.awalan || '-' || lpad(u.nomor::text, 3, '0')
from urut u
where m.kode = u.kode;
