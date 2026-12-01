-- =====================================================================
-- Empório: tabelas
-- Todas têm id, created_at, updated_at, ativo e ordem (e slug quando faz sentido).
-- =====================================================================


create or replace function public.tocar_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Equipe do painel (só usuários convidados)
--   admin  = tudo
--   editor = só o blog
-- ---------------------------------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  nome       text,
  papel      text not null default 'admin' check (papel in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Categorias: cortinas, persianas, moveis, decoracao, sob_medida
-- ---------------------------------------------------------------------
create table public.categorias (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug in ('cortinas', 'persianas', 'moveis', 'decoracao', 'sob_medida')),
  nome        text not null,
  descricao   text,
  ativo       boolean not null default true,
  ordem       int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Modelos de cortinas e persianas
-- ---------------------------------------------------------------------
create table public.modelos (
  id              uuid primary key default gen_random_uuid(),
  categoria_id    uuid not null references public.categorias(id) on delete restrict,
  nome            text not null,
  slug            text not null,
  descricao_curta text,
  descricao       text,              -- markdown
  acabamentos     text,              -- opcional; vazio não aparece no site
  foto_capa       text,              -- opcional; sem ela, usa a 1ª foto ambientada
  destaque        boolean not null default false,
  seo_title       text,
  seo_description text,
  ativo           boolean not null default true,
  ordem           int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (categoria_id, slug)
);
create index modelos_categoria_idx on public.modelos (categoria_id, ativo, ordem);

create table public.tecidos (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,         -- Decorativo, Tela solar, Blackout...
  slug        text not null unique,
  explicacao  text,
  icone       text,                  -- nome de ícone (lucide) ou URL
  ativo       boolean not null default true,
  ordem       int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.modelo_tecidos (
  id          uuid primary key default gen_random_uuid(),
  modelo_id   uuid not null references public.modelos(id) on delete cascade,
  tecido_id   uuid not null references public.tecidos(id) on delete cascade,
  observacao  text,                  -- ex.: tipo de prega
  ativo       boolean not null default true,
  ordem       int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (modelo_id, tecido_id)
);

create table public.acionamentos (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,         -- Manual, Motorizado
  slug        text not null unique,
  explicacao  text,
  ativo       boolean not null default true,
  ordem       int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.modelo_acionamentos (
  id              uuid primary key default gen_random_uuid(),
  modelo_id       uuid not null references public.modelos(id) on delete cascade,
  acionamento_id  uuid not null references public.acionamentos(id) on delete cascade,
  observacao      text,
  ativo           boolean not null default true,
  ordem           int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (modelo_id, acionamento_id)
);

-- ---------------------------------------------------------------------
-- Peças: móveis, decoração e sob medida
--   status: disponivel | vendido   (vendido some do site)
--   tipo:   pronta_entrega | sob_medida
--   fornecedor_interno: NUNCA aparece no site (fora da view pecas_publicas
--   e sem permissão de leitura para visitantes)
-- ---------------------------------------------------------------------
create table public.pecas (
  id                  uuid primary key default gen_random_uuid(),
  categoria_id        uuid not null references public.categorias(id) on delete restrict,
  nome                text not null,
  slug                text not null unique,
  descricao           text,
  dimensoes           text,
  status              text not null default 'disponivel' check (status in ('disponivel', 'vendido')),
  tipo                text not null default 'pronta_entrega' check (tipo in ('pronta_entrega', 'sob_medida')),
  grupo               text,          -- ex.: Poltronas, Sofás, Mesas
  fornecedor_interno  text,
  destaque            boolean not null default false,
  seo_title           text,
  seo_description     text,
  ativo               boolean not null default true,
  ordem               int not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index pecas_lista_idx on public.pecas (categoria_id, tipo, status, ativo, ordem);

-- ---------------------------------------------------------------------
-- Fotos de qualquer entidade
--   entidade_tipo: modelo | peca | servico | post | site
--   entidade_id:   id da entidade (para "site", a chave do espaço, ex.: atelie-1)
--   tipo:          produto | ambientado
-- ---------------------------------------------------------------------
create table public.fotos (
  id                uuid primary key default gen_random_uuid(),
  entidade_tipo     text not null check (entidade_tipo in ('modelo', 'peca', 'servico', 'post', 'site')),
  entidade_id       text not null,
  url               text not null,
  tipo              text not null default 'produto' check (tipo in ('produto', 'ambientado')),
  alt               text not null default '',
  legenda           text,
  tecido_utilizado  text,
  largura           int,
  altura            int,
  ativo             boolean not null default true,
  ordem             int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index fotos_entidade_idx on public.fotos (entidade_tipo, entidade_id, ordem);

-- ---------------------------------------------------------------------
-- Serviços
-- ---------------------------------------------------------------------
create table public.servicos (
  id              uuid primary key default gen_random_uuid(),
  nome            text not null,
  slug            text not null unique,
  descricao_curta text,
  descricao       text,              -- markdown
  foto            text,
  seo_title       text,
  seo_description text,
  ativo           boolean not null default true,
  ordem           int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Blog. Publicado = ativo e publicado_em <= agora. Rascunho = ativo false.
-- ---------------------------------------------------------------------
create table public.posts (
  id              uuid primary key default gen_random_uuid(),
  titulo          text not null,
  slug            text not null unique,
  resumo          text,
  conteudo        text,              -- markdown
  capa            text,
  capa_alt        text,
  autor           text,
  publicado_em    timestamptz,
  seo_title       text,
  seo_description text,
  ativo           boolean not null default false,
  ordem           int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index posts_publicados_idx on public.posts (ativo, publicado_em desc);

-- ---------------------------------------------------------------------
-- Leads do formulário de orçamento
-- ---------------------------------------------------------------------
create table public.leads (
  id               uuid primary key default gen_random_uuid(),
  produto          text,
  modelo           text,
  necessidade      text,
  medidas          text,
  cidade           text,
  nome             text not null,
  whatsapp         text,             -- o formulário não pede; a equipe preenche ao responder
  origem_pagina    text,
  enviou_whatsapp  boolean not null default false,
  user_agent       text,
  utm              jsonb,
  ip_hash          text,
  status           text not null default 'novo' check (status in ('novo', 'respondido', 'fechado')),
  observacoes      text,
  ativo            boolean not null default true,
  ordem            int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index leads_created_idx on public.leads (created_at desc);
create index leads_ip_idx on public.leads (ip_hash, created_at desc);

-- ---------------------------------------------------------------------
-- Textos editáveis do site (sobre, garantia, endereço, horário...)
-- ---------------------------------------------------------------------
create table public.config_site (
  id          uuid primary key default gen_random_uuid(),
  chave       text not null unique,
  valor       text,
  rotulo      text,                  -- nome amigável no painel
  ajuda       text,                  -- dica no painel
  formato     text not null default 'texto' check (formato in ('texto', 'texto_longo', 'markdown')),
  ativo       boolean not null default true,
  ordem       int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- updated_at automático em todas as tabelas
do $$
declare t text;
begin
  foreach t in array array['categorias','modelos','tecidos','modelo_tecidos','acionamentos','modelo_acionamentos',
                           'pecas','fotos','servicos','posts','leads','config_site'] loop
    execute format('create trigger %I before update on public.%I for each row execute function public.tocar_updated_at()',
                   t || '_updated_at', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- View pública das peças: sem fornecedor_interno e só disponíveis
-- ---------------------------------------------------------------------
create view public.pecas_publicas with (security_invoker = true) as
select p.id, p.categoria_id, c.slug as categoria_slug, p.nome, p.slug, p.descricao, p.dimensoes,
       p.tipo, p.grupo, p.destaque, p.seo_title, p.seo_description, p.ordem, p.created_at, p.updated_at
from public.pecas p
join public.categorias c on c.id = p.categoria_id
where p.ativo and p.status = 'disponivel' and c.ativo;
