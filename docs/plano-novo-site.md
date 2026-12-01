# Plano: novo site da Empório das Cortinas

Este plano cobre os 14 blocos da lista de alterações. Está dividido em fases, cada uma entregável e publicável por conta própria.

> **Decisões de 19/11/2026**
> - Stack confirmada: Next.js + Supabase + Vercel. O SQL fica em `supabase/` e é executado à mão no Supabase.
> - O sistema do Leandro não será reaproveitado: o formulário de orçamento foi escrito do zero.
> - Os itens da Black Friday não serão importados. O estoque de móveis e decoração será enviado depois para cadastro.
> - Blog: a matéria é gerada por IA a partir de título, assunto e referência, com foco em SEO.
> - Tipografia: Cormorant Garamond (títulos) + Jost (texto).
> - Fases 1 a 7 implementadas em código. Falta: conteúdo real (fotos, estoque, história, garantias), configuração do Supabase/Vercel e Search Console.

---

## 0. Onde estamos hoje

| Item | Situação atual |
|---|---|
| Stack | React 19 + Vite (SPA) + Tailwind 4, gerado no AI Studio |
| Páginas React | Home, Sobre, Produtos, Processo, Blog, Contato. Textos fixos no código, fotos de banco (`picsum`) |
| Páginas estáticas | `/bio` e `/black-friday-2026` (catálogo de 179 itens em `produtos.js`, filtros, busca, carrinho, lead → Google Sheets → WhatsApp) |
| Backend / banco | Não tem. Leads só vão para o Google Sheets da Black Friday (URL ainda vazia) |
| Admin | Não tem |
| SEO | Ruim. Uma SPA entrega HTML vazio, sem título, descrição ou sitemap por página |
| Identidade | Preto `#1A1A1A`, off-white `#F5F2ED`, dourado `#C5A059`, Playfair Display + Inter |

**Conclusão:** os itens de admin, blog, leads no banco e SEO por produto não cabem numa SPA estática. O site precisa de backend, banco e renderização no servidor.

---

## 1. Decisão de arquitetura (recomendada)

| Camada | Escolha | Por quê |
|---|---|---|
| Framework | **Next.js (App Router)** | Páginas geradas no servidor (SSG/ISR): cada produto, modelo e artigo vira HTML indexável com meta tags próprias. Reaproveita os componentes React e o Tailwind atuais |
| Banco, login e arquivos | **Supabase** (Postgres + Auth + Storage) | Um serviço só para produtos, leads, blog, imagens e login do admin. Plano gratuito atende o volume da loja |
| Hospedagem | **Vercel** | Deploy a cada push no GitHub, imagens otimizadas, ISR (a página atualiza quando a Júlia publica, sem rebuild manual) |
| Imagens | `next/image` + Supabase Storage | WebP/AVIF automático, tamanhos responsivos, lazy load |
| Editor do blog | Tiptap (editor rico) ou Markdown com upload de imagem | A Júlia escreve como num editor de texto |

`/bio` continua como página estática. `/black-friday-2026` fica no ar até o fim da campanha e depois redireciona para `/moveis`.

---

## 2. Modelo de dados

```
categorias      id, tipo (movel|decoracao|cortina|persiana), nome, slug, ordem
produtos        id, tipo, categoria_id, nome, slug, descricao, medidas,
                personalizacao (texto), disponibilidade (showroom|encomenda|vendido|oculto),
                fornecedor (interno, NUNCA exibido), codigo, destaque, ordem,
                seo_titulo, seo_descricao, criado_em, atualizado_em
produto_imagens id, produto_id, url, legenda, tecido (ex.: "Linho Rústico Areia"),
                ambiente (bool: foto instalada), ordem
tecidos         id, nome, tipo (decorativo|tela_solar|blackout|outro), descricao, imagem
produto_tecidos produto_id, tecido_id           (quais tecidos o modelo aceita)
acionamentos    id, nome, tipo (manual|motorizado), descricao
pregas          id, nome, descricao, imagem      (só cortinas)
servicos        id, nome, slug, descricao, imagem, ordem
portfolio       id, titulo, slug, descricao, local, imagens[], produtos[], data
posts           id, titulo, slug, resumo, conteudo, capa, status (rascunho|publicado),
                seo_titulo, seo_descricao, publicado_em, autor
leads           id, nome, whatsapp, categoria, modelo, necessidade, mensagem,
                origem (pagina), utm, enviado_whatsapp (bool), status (novo|em atendimento|fechado|perdido), criado_em
usuarios_admin  (Supabase Auth) + papel (admin|editor)
```

Cortinas, persianas, móveis e decoração usam a **mesma tabela `produtos`**, com `tipo`. Isso cumpre "reaproveitar a estrutura" (itens 4 e 7) e deixa um único CRUD no admin.

---

## 3. Fases

### Fase 1: Fundação e identidade visual (blocos 1 e 2)
- [ ] Migrar o projeto para Next.js, mantendo Tailwind e os componentes que servirem
- [ ] Criar projeto no Supabase e na Vercel; variáveis de ambiente; remover resto do AI Studio (Gemini, `metadata.json`)
- [ ] Design system: preto e branco como base, dourado só em detalhes (filetes, ícones, hover, CTAs secundários)
- [ ] Tipografia: títulos em serifada elegante (sugestão: **Cormorant Garamond** ou manter **Playfair Display**), texto em sans fina (**Inter** ou **Jost**). Validar 2 opções com o cliente
- [ ] Inserir a logo oficial (SVG) no cabeçalho, rodapé, favicon e imagem de compartilhamento
- [ ] Cabeçalho novo com menu: Home · Sobre nós · Produtos (submenu: Cortinas, Persianas, Móveis, Decoração) · Serviços · Portfólio · Garantias · Blog · Contato
- [ ] Menu mobile em tela cheia; botão flutuante de WhatsApp em todas as páginas
- [ ] Layout mobile-first em todas as páginas (testar em 375px, 768px e desktop)

**Rotas:** `/`, `/sobre-nos`, `/produtos`, `/cortinas`, `/cortinas/[modelo]`, `/persianas`, `/persianas/[modelo]`, `/moveis`, `/moveis/[produto]`, `/decoracao`, `/decoracao/[produto]`, `/servicos`, `/servicos/[servico]`, `/portfolio`, `/portfolio/[projeto]`, `/garantias`, `/blog`, `/blog/[artigo]`, `/contato`, `/orcamento`, `/admin/*`. Redirecionar as rotas antigas (`/sobre`, `/processo`) com 301.

### Fase 2: Banco, admin básico e formulário de orçamento (blocos 11 e 13)
O formulário vem cedo porque é o que gera venda, e o admin é pré-requisito para cadastrar os catálogos.
- [ ] Criar as tabelas acima com regras de acesso (RLS): público só lê o que está publicado e não vê `fornecedor`; só admin escreve; leads só admin lê
- [ ] Login do admin (`/admin`) com e-mail e senha pelo Supabase Auth; papéis admin e editor (Júlia = editor do blog)
- [ ] Formulário de orçamento com até 5 campos:
  1. Nome
  2. WhatsApp
  3. Categoria (cortina, persiana, móvel, decoração, serviço)
  4. Modelo (lista filtrada pela categoria, já preenchida quando vem da página do produto)
  5. Necessidade (ex.: "quarto, blackout, 2 janelas"; opções rápidas + texto livre)
- [ ] Sem preço calculado
- [ ] Fluxo: grava o lead no banco **antes** de abrir o WhatsApp → abre `wa.me` com mensagem pronta → o lead fica salvo mesmo se a pessoa não enviar
- [ ] Guardar origem (página, UTM, botão clicado) para saber o que gera contato
- [ ] Anti-spam: honeypot + limite de envios por IP
- [ ] Admin de leads: lista, filtros por data, categoria e status, troca de status, exportar CSV
- [ ] Opcional: aviso de lead novo por e-mail para a equipe
- [ ] **Reaproveitar a lógica do sistema do Leandro**: preciso do código ou do repositório dele (não está nesta máquina)

### Fase 3: Catálogo de móveis e decoração (blocos 4 e 7)
- [ ] Importar os 179 itens de `public/black-friday-2026/produtos.js` para o banco como ponto de partida (sem os preços da Black Friday)
- [ ] Listagem com busca, filtro por categoria, filtro **No showroom / Sob encomenda** e ordenação, reaproveitando a lógica e o visual dos cards da Black Friday
- [ ] Selo visual diferenciando "Pronta entrega no showroom" de "Sob encomenda"
- [ ] Página de cada produto: galeria, descrição, medidas, bloco "Personalização e medidas especiais", botões "Consultar no WhatsApp" e "Solicitar orçamento"
- [ ] Vendido → um clique no admin oculta da vitrine (fica no histórico)
- [ ] Campo fornecedor só interno; nenhum nome de marca ou catálogo de fornecedor aparece no site
- [ ] Decoração usa os mesmos componentes, com categorias próprias
- [ ] Admin: CRUD de produtos, upload múltiplo de fotos com reordenação, categorias, disponibilidade

### Fase 4: Cortinas e persianas (blocos 5 e 6)
- [ ] Páginas `/cortinas` e `/persianas` com introdução, grade de modelos e CTA de orçamento
- [ ] Página individual por modelo, **usando a página de produto da Unilu como referência de estrutura** (preciso do link exato):
  - Galeria: fotos do produto + fotos instaladas em ambientes reais, cada uma com legenda do tecido usado
  - Descrição e características
  - Tecidos aceitos, com explicação de decorativo × tela solar × blackout (quando se aplica)
  - Acionamento manual e motorizado
  - Pregas (cortinas): prega americana, macho, wave, ilhós etc.
  - Personalização
  - Botão "Solicitar orçamento" que abre o formulário com categoria e modelo preenchidos
- [ ] Páginas de apoio reaproveitáveis: "Guia de tecidos", "Tipos de acionamento", "Tipos de prega" (bom para SEO e para linkar de cada modelo)
- [ ] Admin: CRUD de modelos, tecidos, acionamentos e pregas; marcar o tecido de cada foto

### Fase 5: Home, Sobre, Serviços, Garantias e Portfólio (blocos 3, 8, 9 e 10)
**Home**
- [ ] Banner principal com foto real em tela cheia, frase curta e dois CTAs (Orçamento · WhatsApp)
- [ ] Categorias (cortinas, persianas, móveis, decoração)
- [ ] Diferenciais (ateliê próprio, equipe de instalação própria, visita técnica, pós-venda, anos de mercado)
- [ ] Serviços em destaque
- [ ] Fotos da loja e do showroom
- [ ] Etapas de atendimento: contato → visita técnica → projeto e orçamento → produção no ateliê → instalação → pós-venda
- [ ] Últimos 3 artigos do blog
- [ ] CTAs de WhatsApp espalhados pela página

**Serviços** (`/servicos` + página por serviço): lavagem de cortinas, higienização, manutenção de cortinas, manutenção de persianas, instalação, demais serviços. Cada um com CTA de orçamento.

**Garantias** (`/garantias`): prazos e cobertura por tipo de produto, como acionar, atendimento pós-venda.

**Portfólio** (`/portfolio`): projetos executados com galeria, ambiente, produtos usados e bairro/cidade; seção de processo (ateliê, produção, equipe uniformizada, visita técnica, pós-venda, estrutura própria).

**Sobre nós** (`/sobre-nos`): história, ano de fundação, experiência, diferenciais, fotos da estrutura, endereço com mapa, e texto pensado para busca local ("loja de cortinas em Foz do Iguaçu").

- [ ] Admin: CRUD de serviços e de projetos do portfólio com galeria

### Fase 6: Blog (bloco 12)
- [ ] `/blog` com lista, categorias e paginação; `/blog/[slug]` com artigo, autor, data, artigos relacionados e CTA de orçamento
- [ ] Painel da Júlia: criar, editar, salvar rascunho, publicar, despublicar, excluir; inserir imagens no corpo e capa
- [ ] Campos de SEO por artigo (título, descrição, slug editável, imagem de compartilhamento) com prévia de como aparece no Google
- [ ] Ao publicar, a página e o sitemap atualizam sozinhos (ISR / revalidação)
- [ ] Pauta inicial de 8 a 10 artigos (ex.: "Blackout ou tela solar: qual escolher?", "Como lavar cortina de linho", "Persiana rolô × double vision", "Cortinas para o calor de Foz do Iguaçu", "Quanto tempo dura uma cortina sob medida")

### Fase 7: SEO e Google (bloco 14)
- [ ] `title`, `description`, canonical e Open Graph (WhatsApp, Instagram, Facebook) próprios por página, produto, modelo e artigo
- [ ] Imagem de compartilhamento automática por produto e artigo
- [ ] Dados estruturados (JSON-LD): `LocalBusiness`/`HomeAndConstructionBusiness` com endereço e horário, `Product`, `Article`, `BreadcrumbList`, `FAQPage`
- [ ] Palavras-chave locais: "cortinas em Foz do Iguaçu", "persianas Foz do Iguaçu", "móveis Foz do Iguaçu", "lavagem de cortinas Foz do Iguaçu" etc., aplicadas nos títulos, H1 e textos
- [ ] `sitemap.xml` gerado do banco (inclui produtos e artigos) e `robots.txt` (bloqueia `/admin`)
- [ ] Google Search Console: verificar domínio, enviar sitemap, acompanhar indexação. Precisa de acesso à conta Google da loja
- [ ] Revisar o Perfil da Empresa no Google (nome, categoria, site, fotos) para bater com o site
- [ ] Imagens: WebP/AVIF, tamanhos responsivos, lazy load, `alt` descritivo. Meta: Lighthouse acima de 90 no celular
- [ ] Redirects 301 das rotas antigas e da Black Friday

### Fase 8: Conteúdo, testes e lançamento
- [ ] Cadastrar todo o catálogo (móveis do showroom, encomenda, cortinas, persianas, decoração)
- [ ] Treinar a equipe e a Júlia no admin (guia curto em `docs/`)
- [ ] Testes em celulares reais (iPhone e Android), formulário ponta a ponta, lead gravado mesmo sem envio
- [ ] Apontar o domínio para a Vercel, HTTPS, Google Analytics/Tag Manager e pixel do Meta (se usarem)

---

## 4. O que preciso da loja (bloqueia partes do trabalho)

| Material | Para qual fase |
|---|---|
| Logo oficial em vetor (SVG/AI/PDF) | 1 |
| Fotos reais em alta: loja, showroom, ateliê, equipe uniformizada, produtos instalados, projetos | 3 a 5 |
| Lista de modelos de cortinas e persianas comercializados, com tecidos e acionamentos de cada um | 4 |
| Lista de móveis e decoração do showroom e sob encomenda (pode partir da planilha da Black Friday) | 3 |
| História, ano de fundação, diferenciais, regras de garantia, lista de serviços | 5 |
| Link da página da Unilu usada como referência | 4 |
| Código ou acesso ao sistema de orçamento do Leandro | 2 |
| E-mails de quem vai acessar o admin (Júlia e equipe) | 2 |
| Acesso ao domínio (DNS), Google Search Console e Perfil da Empresa no Google | 7 e 8 |
| Número de WhatsApp que recebe os orçamentos (hoje: +55 45 3526-4647) | 2 |

---

## 5. Decisões em aberto

1. **Stack**: confirmar Next.js + Supabase + Vercel (recomendado) ou outra preferência de hospedagem.
2. **Tipografia**: Playfair Display (atual) ou trocar por Cormorant Garamond / outra.
3. **Leads**: só no banco com painel no admin, ou também espelhar no Google Sheets como na Black Friday.
4. **Ordem das fases**: proposta acima prioriza estrutura → leads → catálogo. Se a prioridade for aparecer no Google rápido, dá para adiantar Sobre/Serviços (Fase 5) antes dos catálogos.
