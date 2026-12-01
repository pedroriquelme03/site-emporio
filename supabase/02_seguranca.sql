-- =====================================================================
-- Empório das Cortinas — 02: regras de acesso (RLS)
-- Visitante: só lê o que está publicado. Nunca lê leads nem fornecedor.
-- admin: tudo. editor: só o blog.
-- =====================================================================

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and papel = 'admin');
$$;

create or replace function public.is_equipe()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

grant execute on function public.is_admin()  to anon, authenticated;
grant execute on function public.is_equipe() to anon, authenticated;

alter table public.admins            enable row level security;
alter table public.categorias        enable row level security;
alter table public.produtos          enable row level security;
alter table public.produtos_interno  enable row level security;
alter table public.produto_imagens   enable row level security;
alter table public.opcoes            enable row level security;
alter table public.produto_opcoes    enable row level security;
alter table public.servicos          enable row level security;
alter table public.portfolio         enable row level security;
alter table public.portfolio_imagens enable row level security;
alter table public.posts             enable row level security;
alter table public.leads             enable row level security;
alter table public.fotos_site        enable row level security;

-- Recria as políticas do zero (pode rodar este arquivo mais de uma vez)
do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- admins: cada um vê o próprio registro; admin vê e gerencia todos
create policy admins_ver_proprio on public.admins for select using (user_id = auth.uid() or public.is_admin());
create policy admins_gerenciar   on public.admins for all    using (public.is_admin()) with check (public.is_admin());

-- Leitura pública do que está no ar
create policy categorias_publico on public.categorias for select using (ativo or public.is_equipe());
create policy produtos_publico   on public.produtos   for select
  using (disponibilidade in ('showroom', 'encomenda') or public.is_equipe());
create policy produto_imagens_publico on public.produto_imagens for select
  using (exists (select 1 from public.produtos p where p.id = produto_id
                 and (p.disponibilidade in ('showroom', 'encomenda') or public.is_equipe())));
create policy opcoes_publico         on public.opcoes         for select using (true);
create policy produto_opcoes_publico on public.produto_opcoes for select using (true);
create policy servicos_publico  on public.servicos  for select using (ativo or public.is_equipe());
create policy portfolio_publico on public.portfolio for select using (publicado or public.is_equipe());
create policy portfolio_imagens_publico on public.portfolio_imagens for select
  using (exists (select 1 from public.portfolio p where p.id = projeto_id and (p.publicado or public.is_equipe())));
create policy posts_publico on public.posts for select using (status = 'publicado' or public.is_equipe());
create policy fotos_site_publico on public.fotos_site for select using (true);

-- Escrita: admin
create policy categorias_admin        on public.categorias        for all using (public.is_admin()) with check (public.is_admin());
create policy produtos_admin          on public.produtos          for all using (public.is_admin()) with check (public.is_admin());
create policy produtos_interno_admin  on public.produtos_interno  for all using (public.is_admin()) with check (public.is_admin());
create policy produto_imagens_admin   on public.produto_imagens   for all using (public.is_admin()) with check (public.is_admin());
create policy opcoes_admin            on public.opcoes            for all using (public.is_admin()) with check (public.is_admin());
create policy produto_opcoes_admin    on public.produto_opcoes    for all using (public.is_admin()) with check (public.is_admin());
create policy servicos_admin          on public.servicos          for all using (public.is_admin()) with check (public.is_admin());
create policy portfolio_admin         on public.portfolio         for all using (public.is_admin()) with check (public.is_admin());
create policy portfolio_imagens_admin on public.portfolio_imagens for all using (public.is_admin()) with check (public.is_admin());
create policy fotos_site_admin        on public.fotos_site        for all using (public.is_admin()) with check (public.is_admin());
create policy leads_admin             on public.leads             for all using (public.is_admin()) with check (public.is_admin());

-- Blog: admin e editor
create policy posts_equipe on public.posts for all using (public.is_equipe()) with check (public.is_equipe());

-- ---------------------------------------------------------------------
-- Registrar lead (chamado pelo site, sem login)
-- O visitante não tem permissão de INSERT direto na tabela: tudo passa
-- por esta função, que valida os campos e limita 5 envios por 10 min por IP.
-- ---------------------------------------------------------------------
create or replace function public.registrar_lead(
  p_nome text, p_whatsapp text, p_categoria text, p_modelo text, p_necessidade text,
  p_pagina text, p_origem text, p_utm jsonb, p_ip_hash text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_recentes int;
begin
  if coalesce(length(trim(p_nome)), 0) < 2 then raise exception 'nome invalido'; end if;
  if coalesce(length(regexp_replace(p_whatsapp, '\D', '', 'g')), 0) < 10 then raise exception 'whatsapp invalido'; end if;

  if p_ip_hash is not null then
    select count(*) into v_recentes from public.leads
     where ip_hash = p_ip_hash and criado_em > now() - interval '10 minutes';
    if v_recentes >= 5 then raise exception 'muitos envios'; end if;
  end if;

  insert into public.leads (nome, whatsapp, categoria, modelo, necessidade, pagina, origem, utm, ip_hash)
  values (left(trim(p_nome), 120), left(trim(p_whatsapp), 30), left(p_categoria, 60), left(p_modelo, 160),
          left(p_necessidade, 1500), left(p_pagina, 300), left(p_origem, 80), p_utm, left(p_ip_hash, 80))
  returning id into v_id;
  return v_id;
end $$;

revoke all on function public.registrar_lead(text, text, text, text, text, text, text, jsonb, text) from public;
grant execute on function public.registrar_lead(text, text, text, text, text, text, text, jsonb, text) to anon, authenticated;
