/**
 * Espaços de fotos institucionais. A chave é fixa no código; a imagem é enviada no painel
 * (/admin/fotos) e fica na tabela fotos com entidade_tipo = 'site'.
 * Enquanto um espaço não tiver foto, o site mostra um quadro marcado "Foto pendente".
 */
export const ESPACOS_FOTO = [
  { chave: "home-hero", nome: "Topo da página inicial", onde: "Início. Foto ambientada forte, horizontal (mín. 2400 px de largura)" },
  { chave: "categoria-cortinas", nome: "Atalho: Cortinas", onde: "Início e Produtos" },
  { chave: "categoria-persianas", nome: "Atalho: Persianas", onde: "Início e Produtos" },
  { chave: "categoria-moveis", nome: "Atalho: Móveis", onde: "Início e Produtos" },
  { chave: "categoria-decoracao", nome: "Atalho: Decoração", onde: "Início e Produtos" },
  { chave: "categoria-sob-medida", nome: "Atalho: Sob medida", onde: "Início e Produtos" },
  { chave: "cortinas-banner", nome: "Topo de Cortinas", onde: "Página Cortinas" },
  { chave: "persianas-banner", nome: "Topo de Persianas", onde: "Página Persianas" },
  { chave: "moveis-banner", nome: "Topo de Móveis", onde: "Página Móveis" },
  { chave: "decoracao-banner", nome: "Topo de Decoração", onde: "Página Decoração" },
  { chave: "sob-medida-banner", nome: "Topo de Sob medida", onde: "Página Sob medida" },
  { chave: "atendimento", nome: "Atendimento e visita técnica", onde: "Como trabalhamos (passo 1)" },
  { chave: "atelie", nome: "Ateliê próprio", onde: "Como trabalhamos (passo 2), Sobre nós" },
  { chave: "instaladores", nome: "Equipe de instalação uniformizada", onde: "Como trabalhamos (passo 3), Serviços" },
  { chave: "pos-venda", nome: "Pós-venda e visita", onde: "Como trabalhamos (passo 4)" },
  { chave: "loja-fachada", nome: "Fachada da loja", onde: "Sobre nós, Início (Visite a loja)" },
  { chave: "loja-showroom", nome: "Showroom por dentro", onde: "Sobre nós" },
] as const;

export type ChaveFoto = (typeof ESPACOS_FOTO)[number]["chave"];
