# Plano de execução: novo site da Empório

Cortinas, persianas, móveis e decoração, Foz do Iguaçu. Substitui o `docs/plano-novo-site.md` (mantido como histórico).

Execução fase por fase. Ao fim de cada fase: build, testes, commit e marcação dos itens aqui. Conteúdo real que não temos fica como `[[PREENCHER: ...]]` e está listado em `PENDENCIAS.md`.

## 0. Contexto e regras do projeto

Objetivo: mostrar tudo o que a loja faz, gerar orçamentos qualificados pelo WhatsApp e ranquear no Google ("loja de cortinas em Foz do Iguaçu").

Regras de negócio (obrigatórias):

- Não exibir preço em nenhum lugar.
- Sem carrinho, quantidade, checkout, métodos de pagamento ou comparador.
- Sem logos ou nomes das marcas e fornecedores parceiros.
- Sem catálogo completo de fornecedor (PDF ou download). A seleção é curada pela loja.
- Móvel vendido sai do site (`status = 'vendido'` some da listagem pública).
- Todo CTA leva ao formulário de orçamento ou ao WhatsApp.

Identidade visual: preto e branco, dourado só como destaque. Premium, limpo, fotos grandes, muito respiro. Serifada nos títulos (Cormorant Garamond), sans no texto (Jost).

Stack: já existia um projeto Next.js (App Router) + TypeScript + Tailwind 4 + Supabase, feito sobre o plano anterior e ainda sem banco aplicado. Foi mantido e adaptado (decisão registrada no `README.md`).

## Fase 1: Setup e fundação

- [x] Inspecionar o repositório e decidir a stack
- [x] Tailwind com design tokens: `--preto`, `--branco`, `--dourado`, cinzas neutros, fontes, espaçamentos
- [x] Layout base: header com menu, footer (endereço, horário, WhatsApp, Instagram, mapa) e botão flutuante de WhatsApp
- [x] Menu: Início · Sobre nós · Produtos (Cortinas, Persianas, Móveis, Decoração, Sob medida) · Serviços · Como trabalhamos · Blog · Orçamento
- [x] Variáveis de ambiente: `NEXT_PUBLIC_WHATSAPP_NUMBER`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- [x] Criar o `PENDENCIAS.md`

Pronto quando: sobe localmente, o menu navega por todas as rotas e o layout é responsivo em 375, 768 e 1440 px.

## Fase 2: Modelo de dados (Supabase)

Tabelas com `id`, `created_at`, `updated_at`, `ativo`, `ordem` e `slug` quando aplicável: `categorias`, `modelos`, `tecidos`, `modelo_tecidos`, `acionamentos`, `modelo_acionamentos`, `fotos`, `pecas`, `servicos`, `posts`, `leads`, `config_site`. View `pecas_publicas` sem `fornecedor_interno`.

RLS: leitura pública só de `ativo = true` (e, em `pecas`, `status = 'disponivel'`). Escrita só para a equipe do painel. Em `leads`, insert público e select só no painel.

- [x] Criar as migrations
- [x] Seed com tecidos, acionamentos, categorias e 2 modelos de exemplo por categoria
- [x] Gerar os tipos TypeScript

Pronto quando: migrations aplicam do zero, o seed roda e o RLS está testado (anônimo não lê `fornecedor_interno` nem peça vendida).

## Fase 3: Cortinas e persianas

Rotas `/cortinas`, `/cortinas/[slug]`, `/persianas`, `/persianas/[slug]`, com o mesmo componente.

- [x] Grid de modelos com foto de capa (preferindo a ambientada), nome e descrição curta
- [x] Bloco "Entenda os tecidos" (Decorativo, Tela solar, Blackout)
- [x] Bloco "Acionamento" (manual ou motorizado)
- [x] Galeria grande com filtro "No ambiente" / "Produto", ambientadas primeiro
- [x] Lightbox com legenda e "Tecido utilizado: X"
- [x] Tecidos disponíveis do modelo, com observação (tipo de prega etc.)
- [x] Acionamentos disponíveis
- [x] Sem seletor de cores
- [x] Acabamentos: texto opcional; vazio não renderiza
- [x] CTA "Solicitar orçamento deste modelo" com produto e modelo pré-preenchidos

## Fase 4: Móveis, decoração e sob medida

Rotas `/moveis`, `/decoracao`, `/sob-medida`, `/produto/[slug]`.

- [x] Catálogo de showroom: grid com foto, nome e dimensões
- [x] Só `status = 'disponivel'`, com filtro por `grupo`
- [x] Sob medida: seleção curada por tipo, sem fornecedor, com "Fabricamos em tamanho especial e personalizado"
- [x] Busca simples: pronta entrega e sob medida em duas seções
- [x] Página da peça com galeria, descrição, dimensões e CTA com o nome da peça
- [x] Sem preço, carrinho, quantidade ou comparador

Pronto quando: peça marcada como `vendido` some da listagem, da busca e do sitemap, e a URL direta redireciona para a categoria.

## Fase 5: Serviços, garantia e "Como trabalhamos"

- [x] `/servicos`: lavagem, higienização, manutenção de cortinas e persianas, instalação; foto, descrição e CTA de WhatsApp
- [x] Garantia com texto editável (`[[PREENCHER: termos da garantia]]`)
- [x] `/como-trabalhamos`: timeline (atendimento e visita técnica · produção no ateliê · instalação com equipe própria · pós-venda)
- [x] Slots de foto bem marcados (ateliê, instaladores)

## Fase 6: Sobre nós (SEO)

- [x] `/sobre` com texto institucional para o Google
- [x] Bloco "Nossa história" `[[PREENCHER]]`
- [x] Foto da loja e "Visite nosso showroom" com endereço, horário e mapa
- [x] JSON-LD `HomeGoodsStore`

## Fase 7: Formulário de orçamento → WhatsApp

Página `/orcamento` e modal disparado pelos CTAs. Até 5 campos: produto, modelo ou necessidade, medidas, cidade, nome.

- [x] Salvar em `leads` (com `origem_pagina`) antes de abrir o WhatsApp
- [x] Mensagem formatada em `https://wa.me/<numero>?text=...`
- [x] Marcar `enviou_whatsapp = true` (best effort)
- [x] Nunca mostrar preço
- [x] Validação, honeypot, rate limit, mínimo de fricção

## Fase 8: Blog

- [x] `/blog` e `/blog/[slug]` com SEO por post
- [x] Redirects 301 das URLs do blog atual (mecanismo em `redirects-blog.json`; o site no ar não lista matérias no sitemap, lista pendente com a loja)
- [x] 3 posts de exemplo com estrutura, sem inventar fatos

## Fase 9: Painel administrativo

- [x] CRUD de modelos com várias fotos, tipo, legenda, tecido e reordenação por arrastar
- [x] CRUD de peças com botão "Marcar como vendido"
- [x] CRUD de tecidos, acionamentos e serviços
- [x] Editor de posts em markdown com preview e upload de capa
- [x] Edição de `config_site`
- [x] Leads com filtros, status (`novo` / `respondido` / `fechado`) e CSV
- [x] Compressão e redimensionamento no upload (WebP)

> Verificado: build, tipos (cliente Supabase tipado com `database.types.ts`) e compressão WebP no navegador. As telas dependem do login do Supabase e só podem ser testadas com o projeto no ar (ver PENDENCIAS.md).

## Fase 10: Home

- [x] Hero com foto ambientada, headline e CTA
- [x] Atalhos para as categorias
- [x] "Como trabalhamos" resumido
- [x] Destaques: modelos e peças
- [x] Serviços
- [x] Últimos posts
- [x] "Visite a loja"
- [x] Faixa "tudo o que fazemos"

## Fase 11: SEO técnico, performance e acessibilidade

- [x] Metadata por página, OG, `sitemap.xml` dinâmico (sem vendidos) e `robots.txt`
- [x] JSON-LD: `LocalBusiness`, `Product` (sem preço), `BlogPosting`, `BreadcrumbList`
- [x] `next/image` com lazy loading; meta Lighthouse ≥ 90 no mobile
- [x] Alt text obrigatório nas fotos
- [x] 404 personalizada com CTA
- [x] Analytics com eventos `lead_submit` e `whatsapp_click`

> Lighthouse mobile (build de produção com dados de demonstração, 01/12/2026): Início 94/100/96/100, Móveis 91/100/96/100, Orçamento 94/100/96/100, post do blog 95/100/96/100 (desempenho/acessibilidade/boas práticas/SEO). O único aviso de boas práticas é o script do Vercel Analytics, que só existe quando o site roda na Vercel.

## Fase 12: Verificação final

- [x] Busca por "R$", "preço", "carrinho", "comparar" e fornecedores no código e no HTML (42 páginas limpas; só a página estática /black-friday-2026 tem preço e carrinho, ver PENDENCIAS)
- [ ] Fluxo do lead em mobile (Android e iOS): verificado em emulação de celular (375 px); falta testar em aparelhos reais
- [x] Peça vendida some de todos os lugares (vitrine, busca, destaques, sitemap; link direto redireciona)
- [x] Responsividade de todas as páginas (20 páginas × 375/768/1440 sem estouro horizontal)
- [x] `PENDENCIAS.md` consolidado
- [x] `docs/painel.md` em linguagem simples para a Júlia
