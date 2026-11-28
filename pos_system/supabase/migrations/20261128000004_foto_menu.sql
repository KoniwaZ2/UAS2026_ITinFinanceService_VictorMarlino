-- Bucket publik untuk foto menu. Menulis hanya lewat service role di server, jadi tanpa policy.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-menu', 'foto-menu', true, 921600, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
