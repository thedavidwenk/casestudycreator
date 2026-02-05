-- Create storage bucket for assets
insert into storage.buckets (id, name, public)
values ('assets', 'assets', true)
on conflict (id) do nothing;

-- Storage policies
create policy "Users can upload to own folder"
on storage.objects for insert
with check (
  bucket_id = 'assets' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users can update own files"
on storage.objects for update
using (
  bucket_id = 'assets' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users can delete own files"
on storage.objects for delete
using (
  bucket_id = 'assets' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Public read access for assets"
on storage.objects for select
using (bucket_id = 'assets');
