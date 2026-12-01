# Site Empório das Cortinas

Next.js 16 (App Router) + TypeScript + Tailwind 4 + Supabase (banco, imagens e login do painel). Hospedagem: Vercel.

## Decisão de stack

O repositório já tinha um projeto Next.js + Supabase, criado sobre o plano anterior (`docs/plano-novo-site.md`) e ainda sem banco aplicado. Pela regra do plano novo (`docs/plano-execucao.md`), a stack existente foi mantida e adaptada: o modelo de dados foi refeito com as tabelas do plano novo, e os componentes visuais foram reaproveitados. O layout antigo do AI Studio (Vite) foi removido; dele ficaram só as fotos e a marca.

## 1. Banco de dados (Supabase)

O schema está em `supabase/migrations/` e os dados iniciais em `supabase/seed.sql`.

**Com o Supabase CLI** (recomendado):

```bash
npx supabase link --project-ref SEU-PROJETO
npx supabase db push --include-seed   # aplica as migrations e o seed
```

**Sem o CLI:** no painel do Supabase, em **SQL Editor → New query**, cole e rode cada arquivo de `supabase/migrations/` em ordem (pelo nome) e depois o `supabase/seed.sql`. O seed pode rodar mais de uma vez sem duplicar.

Depois:

1. Em **Authentication → Providers → Email**, desligue *Allow new users to sign up*. O painel é só para convidados.
2. Convide a equipe em **Authentication → Users → Invite user**.
3. Dê o acesso rodando `supabase/criar_admin.sql` (troque o e-mail dentro do arquivo). Papéis: `admin` (tudo) e `editor` (só o blog).

### Regras de acesso (RLS)

| Quem | O que pode |
|---|---|
| Visitante | Lê só o que está `ativo`. Em peças, só `status = 'disponivel'`, e nunca a coluna `fornecedor_interno` (a view `pecas_publicas` já vem sem ela). Grava lead só pela função `registrar_lead`, com limite de 5 envios a cada 10 minutos por IP |
| Editor | Blog (posts e fotos de post) |
| Admin | Tudo, inclusive leads |

### Testes e tipos

```bash
npm test            # aplica as migrations do zero num Postgres em memória (PGlite), roda o seed e testa o RLS
npm run db:tipos    # gera src/lib/database.types.ts a partir das migrations
```

## 2. Variáveis de ambiente

Copie `.env.example` para `.env.local` e cadastre as mesmas variáveis na Vercel (**Settings → Environment Variables**):

| Variável | Para quê |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Domínio final, ex.: `https://www.emporiodascortinas.com.br` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Número que recebe os orçamentos (só dígitos, com 55) |
| `SUPABASE_URL` e `SUPABASE_ANON_KEY` | Supabase → Project Settings → API. São repassadas ao navegador pelo `next.config.ts` |
| `SUPABASE_SERVICE_ROLE_KEY` | Só no servidor. Não é usada pelo site no ar; fica para scripts de importação |
| `NEXT_PUBLIC_GA_ID` | Opcional. Google Analytics 4 |
| `GEMINI_API_KEY` | Opcional. Gera rascunhos de matéria no editor do blog |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Opcional. Meta tag do Google Search Console |

## 3. Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

### Modo demonstração

Em `npm run dev` **sem** as chaves do Supabase, o site lê de um Postgres em memória (PGlite) com as mesmas migrations, o seed, as regras de RLS como visitante e fotos de teste (`scripts/db/demo.sql`). Serve para ver e testar o site inteiro, inclusive o formulário de orçamento, sem banco no ar. Em produção sem Supabase, o site abre com os catálogos vazios. Para um build de produção com os dados de teste: `DADOS_DEMO=1 npm run build && DADOS_DEMO=1 npx next start`.

O painel (`/admin`) precisa do Supabase de verdade (login).

## 4. Páginas

| Rota | O que é |
|---|---|
| `/` | Início |
| `/sobre` | Sobre nós, história e showroom (texto pensado para o Google) |
| `/produtos` | Atalhos para as cinco vitrines |
| `/cortinas`, `/persianas` e `/[categoria]/[slug]` | Modelos sob medida (mesmo componente) |
| `/moveis`, `/decoracao` | Peças à pronta entrega, com filtro por grupo |
| `/sob-medida` | Seleção curada por tipo |
| `/produto/[slug]` | Página da peça. Vendida: redireciona para a vitrine |
| `/busca?q=` | Separa pronta entrega, sob medida e modelos |
| `/servicos`, `/servicos/[slug]` | Serviços |
| `/como-trabalhamos` | Passo a passo, com fotos do ateliê e da equipe |
| `/garantias` | Termos da garantia (texto do painel) |
| `/blog`, `/blog/[slug]` | Blog |
| `/orcamento` | Formulário de orçamento (o mesmo do modal dos botões) |
| `/admin` | Painel. Guia de uso em `docs/painel.md` |

Endereços antigos (`/sobre-nos`, `/contato`, `/processo`, `/portfolio`, `/moveis/:slug`, `/decoracao/:slug`) têm redirect 301 no `next.config.ts`. Matérias do blog antigo entram em `redirects-blog.json`.

## 5. Regras de negócio

- Sem preço, carrinho, quantidade, checkout ou comparador. O JSON-LD `Product` não tem `offers`.
- Fornecedor só no campo interno `pecas.fornecedor_interno`, fora da view pública e sem permissão de leitura para visitantes.
- Peça vendida sai da vitrine, da busca, dos destaques e do sitemap.
- Todo CTA abre o formulário de orçamento (com produto e modelo preenchidos) ou o WhatsApp.

## 6. Orçamento → WhatsApp

O formulário grava o lead em `/api/leads` (função `registrar_lead`, com limite por IP e honeypot) **antes** de abrir o `wa.me` com a mensagem pronta, e marca `enviou_whatsapp` por `sendBeacon`. Eventos `lead_submit` e `whatsapp_click` vão para o Vercel Analytics e, com `NEXT_PUBLIC_GA_ID`, para o GA4.

## 7. Documentos

- `docs/plano-execucao.md`: o plano, com o que foi feito em cada fase
- `PENDENCIAS.md`: conteúdo, fotos e decisões que dependem da loja
- `docs/painel.md`: guia do painel para a equipe

## Páginas estáticas mantidas

`/bio` (links do Instagram) e `/black-friday-2026` continuam em `public/`, fora do Next.
