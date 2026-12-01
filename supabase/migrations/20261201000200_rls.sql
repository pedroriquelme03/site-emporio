-- =====================================================================
-- Empório: regras de acesso (RLS)
-- Visitante (anon): só lê o que está ativo; em peças, só as disponíveis e
--   sem a coluna fornecedor_interno. Nunca lê leads.
-- Equipe (admins): admin escreve tudo; editor só o blog.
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

do $$
declare t text;
begin
  foreach t in array array['admins','categorias','modelos','tecidos','modelo_tecidos','acionamentos','modelo_acionamentos',
                           'pecas','fotos','servicos','posts','leads','config_site'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Equipe
-- ---------------------------------------------------------------------
create policy admins_ver on public.admins for select using (user_id = auth.uid() or public.is_admin());
create policy admins_gerenciar on public.admins for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Leitura pública: só ativo = true (equipe vê tudo)
-- ---------------------------------------------------------------------
create policy categorias_ler   on public.categorias   for select using (ativo or public.is_equipe());
create policy modelos_ler      on public.modelos      for select using (ativo or public.is_equipe());
create policy tecidos_ler      on public.tecidos      for select using (ativo or public.is_equipe());
create policy acionamentos_ler on public.acionamentos for select using (ativo or public.is_equipe());
create policy modelo_tecidos_ler on public.modelo_tecidos for select using (ativo or public.is_equipe());
create policy modelo_acionamentos_ler on public.modelo_acionamentos for select using (ativo or public.is_equipe());
create policy servicos_ler     on public.servicos     for select using (ativo or public.is_equipe());
create policy config_site_ler  on public.config_site  for select using (ativo or public.is_equipe());
create policy posts_ler        on public.posts        for select
  using ((ativo and publicado_em is not null and publicado_em <= now()) or public.is_equipe());

-- Peças: só ativas e disponíveis
create policy pecas_ler on public.pecas for select
  using ((ativo and status = 'disponivel') or public.is_equipe());

-- Fotos: só se a foto e a entidade dona estiverem visíveis
create policy fotos_ler on public.fotos for select using (
  public.is_equipe() or (
    ativo and case entidade_tipo
      when 'modelo'  then exists (select 1 from public.modelos  m where m.id::text = entidade_id and m.ativo)
      when 'peca'    then exists (select 1 from public.pecas    p where p.id::text = entidade_id and p.ativo and p.status = 'disponivel')
      when 'servico' then exists (select 1 from public.servicos s where s.id::text = entidade_id and s.ativo)
      when 'post'    then exists (select 1 from public.posts    b where b.id::text = entidade_id and b.ativo)
      else true
    end
  )
);

-- ---------------------------------------------------------------------
-- Escrita: admin (blog e fotos de post: admin e editor)
-- ---------------------------------------------------------------------
create policy categorias_admin   on public.categorias   for all using (public.is_admin()) with check (public.is_admin());
create policy modelos_admin      on public.modelos      for all using (public.is_admin()) with check (public.is_admin());
create policy tecidos_admin      on public.tecidos      for all using (public.is_admin()) with check (public.is_admin());
create policy acionamentos_admin on public.acionamentos for all using (public.is_admin()) with check (public.is_admin());
create policy modelo_tecidos_admin on public.modelo_tecidos for all using (public.is_admin()) with check (public.is_admin());
create policy modelo_acionamentos_admin on public.modelo_acionamentos for all using (public.is_admin()) with check (public.is_admin());
create policy pecas_admin        on public.pecas        for all using (public.is_admin()) with check (public.is_admin());
create policy servicos_admin     on public.servicos     for all using (public.is_admin()) with check (public.is_admin());
create policy config_site_admin  on public.config_site  for all using (public.is_admin()) with check (public.is_admin());
create policy posts_equipe       on public.posts        for all using (public.is_equipe()) with check (public.is_equipe());
create policy fotos_admin        on public.fotos        for all
  using (public.is_admin() or (entidade_tipo = 'post' and public.is_equipe()))
  with check (public.is_admin() or (entidade_tipo = 'post' and public.is_equipe()));

-- Leads: só a equipe lê e altera. O site grava pela função registrar_lead.
create policy leads_admin on public.leads for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- fornecedor_interno: visitante não tem permissão de ler a coluna.
-- (O Supabase dá SELECT em todas as colunas para anon por padrão; aqui
--  trocamos por uma lista sem fornecedor_interno.)
-- ---------------------------------------------------------------------
revoke select on public.pecas from anon;
grant select (id, categoria_id, nome, slug, descricao, dimensoes, status, tipo, grupo, destaque,
              seo_title, seo_description, ativo, ordem, created_at, updated_at)
  on public.pecas to anon;
revoke insert, update, delete on public.pecas from anon;

grant select on public.pecas_publicas to anon, authenticated;

-- Leads: visitante nunca lê nem grava direto na tabela
revoke all on public.leads from anon;

-- ---------------------------------------------------------------------
-- Gravar lead (insert público, com validação e limite por IP)
-- 5 envios a cada 10 minutos por IP.
-- ---------------------------------------------------------------------
create or replace function public.registrar_lead(
  p_nome text, p_produto text, p_modelo text, p_necessidade text, p_medidas text, p_cidade text,
  p_origem_pagina text, p_user_agent text, p_utm jsonb, p_ip_hash text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_recentes int;
begin
  if coalesce(length(trim(p_nome)), 0) < 2 then raise exception 'nome invalido'; end if;

  if p_ip_hash is not null then
    select count(*) into v_recentes from public.leads
     where ip_hash = p_ip_hash and created_at > now() - interval '10 minutes';
    if v_recentes >= 5 then raise exception 'muitos envios'; end if;
  end if;

  insert into public.leads (nome, produto, modelo, necessidade, medidas, cidade, origem_pagina, user_agent, utm, ip_hash)
  values (left(trim(p_nome), 120), left(p_produto, 60), left(p_modelo, 160), left(p_necessidade, 500),
          left(p_medidas, 500), left(p_cidade, 120), left(p_origem_pagina, 300), left(p_user_agent, 300),
          p_utm, left(p_ip_hash, 80))
  returning id into v_id;
  return v_id;
end $$;

-- Marca que a pessoa seguiu para o WhatsApp (best effort; só leads da última hora)
create or replace function public.marcar_lead_whatsapp(p_id uuid)
returns void
language sql security definer set search_path = public as $$
  update public.leads set enviou_whatsapp = true
   where id = p_id and created_at > now() - interval '1 hour';
$$;

revoke all on function public.registrar_lead(text, text, text, text, text, text, text, text, jsonb, text) from public;
grant execute on function public.registrar_lead(text, text, text, text, text, text, text, text, jsonb, text) to anon, authenticated;
revoke all on function public.marcar_lead_whatsapp(uuid) from public;
grant execute on function public.marcar_lead_whatsapp(uuid) to anon, authenticated;
