-- =====================================================================
-- Para onde mandar quem abre o link de uma peça que já foi vendida.
-- Devolve só o slug da categoria (nada mais da peça) quando ela existe
-- mas não está mais disponível. O site redireciona para a categoria.
-- =====================================================================

create or replace function public.categoria_da_peca_indisponivel(p_slug text)
returns text
language sql stable security definer set search_path = public as $$
  select case when p.tipo = 'sob_medida' then 'sob_medida' else c.slug end
  from public.pecas p
  join public.categorias c on c.id = p.categoria_id
  where p.slug = p_slug and not (p.ativo and p.status = 'disponivel')
  limit 1;
$$;

revoke all on function public.categoria_da_peca_indisponivel(text) from public;
grant execute on function public.categoria_da_peca_indisponivel(text) to anon, authenticated;
