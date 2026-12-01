# Pendências

Tudo o que depende da loja ou de uma decisão. Nada disso bloqueia o desenvolvimento: o site funciona e mostra `[[PREENCHER: ...]]` ou "Foto pendente" até o conteúdo chegar.

Para achar os marcadores no código: `grep -rn "PREENCHER" src supabase`. No painel, a tela **Início** lista o que falta e **Textos do site** marca cada campo pendente.

## 1. Decisões que preciso de você

| # | Assunto | Por que importa | Sugestão |
|---|---|---|---|
| 1 | **WhatsApp do cliente no formulário.** O plano limita a 5 campos (produto, modelo, medidas, cidade, nome) e não pede o WhatsApp. | Se a pessoa preencher e não enviar a mensagem, o lead fica salvo mas sem contato. A coluna `leads.whatsapp` existe e a equipe pode preencher no painel. | Trocar "Cidade" por "WhatsApp", ou aceitar 6 campos. |
| 2 | **Página `/black-friday-2026`** (em `public/`) mostra preços, quantidade e carrinho. | Fere as regras "sem preço" e "sem carrinho" do plano novo. Ficou como estava porque é campanha em andamento. | Tirar do ar ao fim da campanha e redirecionar para `/moveis` (uma linha no `next.config.ts`). |
| 3 | **Portfólio e Contato** do plano anterior foram removidos (não estão no plano novo). | `/contato` redireciona para o showroom no Sobre e `/portfolio` para Como trabalhamos (301). | Confirmar. |
| 4 | **Gerador de matérias por IA** (decisão de 19/11) foi mantido como opcional no editor do blog. | Só aparece com `GEMINI_API_KEY` configurada. Sem a chave, o editor é só markdown. | Confirmar se continua. |
| 5 | **Referência "UnilU"** e **sistema do Leandro**. | A página de modelo foi montada pela estrutura descrita no plano. O sistema do Leandro não foi usado (decisão de 19/11). | Mandar o link da UnilU se quiser comparar. |

## 2. Textos da loja (editáveis no painel → Textos do site)

| Campo | Onde aparece |
|---|---|
| Horário de atendimento | Rodapé, Sobre, Visite a loja, Google (JSON-LD) |
| Ano de fundação | Sobre (título e texto), Google |
| Sobre nós: texto principal | Sobre |
| Nossa história | Sobre |
| Termos da garantia | Garantia |
| Endereço, WhatsApp, telefone e Instagram | Já preenchidos com os dados da página /bio. **Conferir.** |

## 3. Conteúdo de catálogo (painel)

- **Modelos de cortinas e persianas**: o seed tem 2 exemplos por categoria, marcados "(exemplo)" e com `[[PREENCHER: descrição do modelo pela loja]]`. Trocar pelos modelos reais ou desmarcar "Aparece no site".
- **Peças de móveis, decoração e sob medida**: 2 exemplos por categoria, com fornecedor fictício "Fornecedor A/B/C (exemplo)". Trocar pelo estoque real.
- **Sob medida**: seleção de 3 modelos por fornecedor, por tipo (Poltronas, Sofás...). O fornecedor fica só no campo interno.
- **Tecidos, acionamentos e serviços**: textos genéricos no seed. Revisar com a loja.
- **Blog**: 3 posts de exemplo como rascunho ("Blackout x tela solar", "Como lavar e conservar cortinas", "Cortina motorizada vale a pena?"). Completar os `[[PREENCHER]]` (recomendações e respostas da loja) e publicar.

## 4. Fotos (painel → Fotos do site e fotos de cada cadastro)

Sessão de fotos com a Júlia. Espaços fixos do site (17):

| Espaço | Página |
|---|---|
| Topo da página inicial (foto ambientada forte, horizontal) | Início |
| Atalhos: Cortinas, Persianas, Móveis, Decoração, Sob medida | Início e Produtos |
| Topos de Cortinas, Persianas, Móveis, Decoração e Sob medida | Cada vitrine |
| Atendimento e visita técnica | Como trabalhamos (passo 1) |
| **Ateliê próprio** | Como trabalhamos (passo 2), Sobre |
| **Equipe de instalação uniformizada** | Como trabalhamos (passo 3), Serviços, Início, Sobre |
| Pós-venda e visita | Como trabalhamos (passo 4) |
| Fachada da loja | Sobre, Início (Visite a loja) |
| Showroom por dentro | Sobre |

Além disso: fotos dos modelos (no ambiente e produto, com o tecido utilizado), das peças e de cada serviço, e a capa de cada post.

## 5. Configuração e lançamento

| Item | Situação |
|---|---|
| Criar o projeto no Supabase, rodar migrations e seed | Passo a passo no README |
| Desligar cadastro aberto no Supabase Auth e convidar a equipe | README |
| E-mails de quem acessa o painel (Júlia e equipe) | Pendente |
| Variáveis na Vercel e domínio apontado | Pendente |
| `NEXT_PUBLIC_GA_ID` (GA4), se for usar | Opcional |
| Google Search Console: verificar domínio e enviar o sitemap | Pendente (precisa da conta da loja) |
| **URLs do blog atual** para os redirects 301 | O sitemap do site no ar só lista a página inicial. Se existir blog antigo, listar as URLs em `redirects-blog.json` |
| Cronograma | Pendente |

## 6. O que não deu para testar aqui

- **Telas do painel** com login real: dependem do Supabase no ar. Foram verificados o build, os tipos e a compressão de imagem no navegador.
- **Celulares reais (Android e iOS)**: o fluxo do lead foi testado em emulação de celular (375 px), incluindo a abertura do WhatsApp com a mensagem completa. Falta testar em aparelhos.
