-- =====================================================================
-- Empório das Cortinas — 01: tabelas
-- Execute no Supabase: SQL Editor > New query > cole tudo > Run.
-- Ordem: 01_schema → 02_seguranca → 03_storage → 04_dados_iniciais → 05_criar_admin
-- =====================================================================

create extension if not exists pgcrypto;

-- Atualiza a coluna atualizado_em sozinha
create or replace function public.tocar_atualizado_em()
returns trigger language plpgsql as $$
begin
  new.atualizado_em = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Equipe com acesso ao painel
--   admin  = acesso total
--   editor = só o blog (ex.: Júlia)
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  nome       text,
  papel      text not null default 'admin' check (papel in ('admin', 'editor')),
  criado_em  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Categorias (móveis, decoração, cortinas, persianas)
-- ---------------------------------------------------------------------
create table if not exists public.categorias (
  id         uuid primary key default gen_random_uuid(),
  tipo       text not null check (tipo in ('movel', 'decoracao', 'cortina', 'persiana')),
  nome       text not null,
  slug       text not null,
  descricao  text,
  ordem      int  not null default 0,
  ativo      boolean not null default true,
  criado_em  timestamptz not null default now(),
  unique (tipo, slug)
);

-- ---------------------------------------------------------------------
-- Produtos: uma tabela para os quatro catálogos
--   disponibilidade:
--     showroom  = peça à pronta entrega na loja
--     encomenda = modelo feito sob encomenda / sob medida
--     vendido   = some do site, fica no histórico
--     oculto    = rascunho ou pausado
-- ---------------------------------------------------------------------
create table if not exists public.produtos (
  id              uuid primary key default gen_random_uuid(),
  tipo            text not null check (tipo in ('movel', 'decoracao', 'cortina', 'persiana')),
  categoria_id    uuid references public.categorias(id) on delete set null,
  nome            text not null,
  slug            text not null,
  codigo          text,
  resumo          text,
  descricao       text,              -- Markdown
  caracteristicas text[] not null default '{}',
  medidas         text,
  personalizacao  text,
  disponibilidade text not null default 'encomenda'
                  check (disponibilidade in ('showroom', 'encomenda', 'vendido', 'oculto')),
  destaque        boolean not null default false,
  ordem           int not null default 0,
  seo_titulo      text,
  seo_descricao   text,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now(),
  unique (tipo, slug)
);
create index if not exists produtos_tipo_disp_idx on public.produtos (tipo, disponibilidade);
create index if not exists produtos_categoria_idx on public.produtos (categoria_id);
drop trigger if exists produtos_atualizado on public.produtos;
create trigger produtos_atualizado before update on public.produtos
  for each row execute function public.tocar_atualizado_em();

-- Dados internos que NUNCA aparecem no site (fornecedor, custo, observações)
create table if not exists public.produtos_interno (
  produto_id  uuid primary key references public.produtos(id) on delete cascade,
  fornecedor  text,
  observacoes text
);

-- Fotos de cada produto
create table if not exists public.produto_imagens (
  id          uuid primary key default gen_random_uuid(),
  produto_id  uuid not null references public.produtos(id) on delete cascade,
  url         text not null,
  legenda     text,
  tecido      text,                  -- tecido que aparece na foto
  ambientada  boolean not null default false,  -- foto instalada em ambiente real
  ordem       int not null default 0,
  criado_em   timestamptz not null default now()
);
create index if not exists produto_imagens_produto_idx on public.produto_imagens (produto_id, ordem);

-- ---------------------------------------------------------------------
-- Opções técnicas de cortinas e persianas
--   grupo: tecido | material | acionamento | prega | acabamento | cor
--   subtipo (tecido): decorativo | tela_solar | blackout
--   subtipo (acionamento): manual | motorizado
-- ---------------------------------------------------------------------
create table if not exists public.opcoes (
  id         uuid primary key default gen_random_uuid(),
  grupo      text not null check (grupo in ('tecido', 'material', 'acionamento', 'prega', 'acabamento', 'cor')),
  subtipo    text,
  nome       text not null,
  descricao  text,
  imagem_url text,
  ordem      int not null default 0,
  criado_em  timestamptz not null default now(),
  unique (grupo, nome)
);

create table if not exists public.produto_opcoes (
  produto_id uuid not null references public.produtos(id) on delete cascade,
  opcao_id   uuid not null references public.opcoes(id) on delete cascade,
  primary key (produto_id, opcao_id)
);

-- ---------------------------------------------------------------------
-- Serviços
-- ---------------------------------------------------------------------
create table if not exists public.servicos (
  id            uuid primary key default gen_random_uuid(),
  nome          text not null,
  slug          text not null unique,
  resumo        text,
  descricao     text,               -- Markdown
  imagem_url    text,
  ordem         int not null default 0,
  ativo         boolean not null default true,
  seo_titulo    text,
  seo_descricao text,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
drop trigger if exists servicos_atualizado on public.servicos;
create trigger servicos_atualizado before update on public.servicos
  for each row execute function public.tocar_atualizado_em();

-- ---------------------------------------------------------------------
-- Portfólio (projetos executados)
-- ---------------------------------------------------------------------
create table if not exists public.portfolio (
  id            uuid primary key default gen_random_uuid(),
  titulo        text not null,
  slug          text not null unique,
  resumo        text,
  descricao     text,               -- Markdown
  local         text,               -- bairro / cidade
  data_projeto  date,
  capa_url      text,
  publicado     boolean not null default false,
  ordem         int not null default 0,
  seo_titulo    text,
  seo_descricao text,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
drop trigger if exists portfolio_atualizado on public.portfolio;
create trigger portfolio_atualizado before update on public.portfolio
  for each row execute function public.tocar_atualizado_em();

create table if not exists public.portfolio_imagens (
  id          uuid primary key default gen_random_uuid(),
  projeto_id  uuid not null references public.portfolio(id) on delete cascade,
  url         text not null,
  legenda     text,
  ordem       int not null default 0
);
create index if not exists portfolio_imagens_projeto_idx on public.portfolio_imagens (projeto_id, ordem);

-- ---------------------------------------------------------------------
-- Blog
-- ---------------------------------------------------------------------
create table if not exists public.posts (
  id             uuid primary key default gen_random_uuid(),
  titulo         text not null,
  slug           text not null unique,
  assunto        text,
  referencia     text,
  palavra_chave  text,
  resumo         text,
  conteudo       text,              -- Markdown
  capa_url       text,
  capa_alt       text,
  status         text not null default 'rascunho' check (status in ('rascunho', 'publicado')),
  seo_titulo     text,
  seo_descricao  text,
  autor          text,
  publicado_em   timestamptz,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now()
);
create index if not exists posts_status_data_idx on public.posts (status, publicado_em desc);
drop trigger if exists posts_atualizado on public.posts;
create trigger posts_atualizado before update on public.posts
  for each row execute function public.tocar_atualizado_em();

-- ---------------------------------------------------------------------
-- Leads do formulário de orçamento
-- ---------------------------------------------------------------------
create table if not exists public.leads (
  id            uuid primary key default gen_random_uuid(),
  nome          text not null,
  whatsapp      text not null,
  categoria     text,
  modelo        text,
  necessidade   text,
  pagina        text,
  origem        text,               -- botão / formulário que gerou o lead
  utm           jsonb,
  ip_hash       text,
  status        text not null default 'novo'
                check (status in ('novo', 'em_atendimento', 'orcamento_enviado', 'fechado', 'perdido')),
  observacoes   text,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists leads_criado_idx on public.leads (criado_em desc);
create index if not exists leads_ip_idx on public.leads (ip_hash, criado_em desc);
drop trigger if exists leads_atualizado on public.leads;
create trigger leads_atualizado before update on public.leads
  for each row execute function public.tocar_atualizado_em();

-- ---------------------------------------------------------------------
-- Fotos institucionais (banner da home, fachada, ateliê, equipe…)
-- A chave é fixa no código; o painel só troca a imagem.
-- ---------------------------------------------------------------------
create table if not exists public.fotos_site (
  chave         text primary key,
  url           text not null,
  alt           text,
  atualizado_em timestamptz not null default now()
);
