# Site Empório das Cortinas

Next.js 16 + Supabase (banco, login e imagens) + Tailwind 4. Hospedagem recomendada: Vercel.

## 1. Banco de dados (Supabase)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor → New query**, rode os arquivos da pasta `supabase/` **nesta ordem**, um por vez:

| Arquivo | O que faz |
|---|---|
| `01_schema.sql` | Cria as tabelas (produtos, categorias, opções, serviços, portfólio, blog, leads, fotos do site, equipe) |
| `02_seguranca.sql` | Regras de acesso: o público só lê o que está publicado; leads e fornecedor só a equipe vê |
| `03_storage.sql` | Cria o bucket de imagens `midia` |
| `04_dados_iniciais.sql` | Categorias, tecidos, pregas, acionamentos, modelos de cortinas e persianas e serviços |
| `05_criar_admin.sql` | Dá acesso ao painel (leia o passo a passo dentro do arquivo) |

Todos podem ser rodados de novo sem duplicar nada.

3. Crie os usuários do painel em **Authentication → Users → Add user** (marque *Auto Confirm User*), troque o e-mail em `05_criar_admin.sql` e rode.
   - `admin`: acesso total
   - `editor`: só o blog (ex.: Júlia)

## 2. Variáveis de ambiente

Copie `.env.example` para `.env.local` (no computador) e cadastre as mesmas variáveis na Vercel (**Settings → Environment Variables**):

| Variável | Onde pegar |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Domínio final, ex.: `https://www.emporiodascortinas.com.br` |
| `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_WHATSAPP` | Número que recebe os orçamentos (só dígitos, com 55) |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey). Usada só pelo gerador de matérias do blog |
| `GEMINI_MODEL` | Opcional. Padrão `gemini-2.5-flash` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Opcional. Código da meta tag do Google Search Console |

## 3. Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # confere se está tudo certo antes de publicar
```

Sem o Supabase configurado o site abre normalmente, com os catálogos vazios.

## 4. Painel (`/admin`)

- **Leads**: todo envio do formulário de orçamento é gravado antes de abrir o WhatsApp, mesmo que a pessoa não envie a mensagem. Filtros, status, anotações e exportação CSV.
- **Cortinas / Persianas / Móveis / Decoração**: cadastro com fotos, legenda, tecido de cada foto, fotos de ambientes, características, medidas, personalização, opções técnicas e SEO. A disponibilidade (*No showroom*, *Sob encomenda*, *Vendido*, *Oculto*) muda direto na lista. *Vendido* tira a peça do site sem apagar.
- **Fornecedor** fica num campo interno que nunca aparece no site.
- **Categorias** e **Tecidos e opções** (tecidos, pregas, acionamentos, materiais, acabamentos, cores).
- **Serviços**, **Portfólio** (com galeria) e **Fotos do site** (banner, loja, ateliê, equipe…).
- **Blog**: preencha título, assunto e referência (link ou texto) e clique em *Gerar matéria*. A IA escreve o texto com subtítulos, perguntas frequentes, links internos, título e descrição para o Google. Revise, coloque a capa e publique.

Ao salvar qualquer coisa no painel, o site atualiza sozinho em instantes.

## 5. SEO

- Título, descrição, canonical e imagem de compartilhamento por página, produto, serviço, projeto e artigo.
- Dados estruturados: loja local (`HomeGoodsStore`), `Product`, `Service`, `BlogPosting`, `FAQPage` e `BreadcrumbList`.
- `/sitemap.xml` gerado do banco e `/robots.txt` (bloqueia `/admin` e `/api`).
- Google Search Console: verifique o domínio (ou use `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`) e envie `https://SEU-DOMINIO/sitemap.xml`.

## Páginas estáticas mantidas

- `/bio` (links do Instagram) e `/black-friday-2026` continuam em `public/`, fora do Next.
