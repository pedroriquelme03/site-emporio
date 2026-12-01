-- =====================================================================
-- Empório das Cortinas — 03: armazenamento de imagens
-- Cria o bucket público "midia" (fotos de produtos, blog, portfólio).
-- Qualquer pessoa vê as imagens; só a equipe envia, troca ou apaga.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('midia', 'midia', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists midia_ler      on storage.objects;
drop policy if exists midia_enviar   on storage.objects;
drop policy if exists midia_alterar  on storage.objects;
drop policy if exists midia_apagar   on storage.objects;

create policy midia_ler     on storage.objects for select using (bucket_id = 'midia');
create policy midia_enviar  on storage.objects for insert to authenticated with check (bucket_id = 'midia' and public.is_equipe());
create policy midia_alterar on storage.objects for update to authenticated using (bucket_id = 'midia' and public.is_equipe());
create policy midia_apagar  on storage.objects for delete to authenticated using (bucket_id = 'midia' and public.is_equipe());
