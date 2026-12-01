/**
 * Espaços de fotos institucionais. A chave é fixa; a imagem é trocada no painel (/admin/fotos).
 * Enquanto um espaço não tiver foto, o site mostra um fundo neutro com o monograma.
 */
export const ESPACOS_FOTO: { chave: string; nome: string; onde: string }[] = [
  { chave: "home-banner", nome: "Banner principal", onde: "Topo da Home (horizontal, mín. 2400px de largura)" },
  { chave: "categoria-cortinas", nome: "Categoria: Cortinas", onde: "Home e página Produtos" },
  { chave: "categoria-persianas", nome: "Categoria: Persianas", onde: "Home e página Produtos" },
  { chave: "categoria-moveis", nome: "Categoria: Móveis", onde: "Home e página Produtos" },
  { chave: "categoria-decoracao", nome: "Categoria: Decoração", onde: "Home e página Produtos" },
  { chave: "loja-1", nome: "Loja / showroom 1", onde: "Home e Sobre nós" },
  { chave: "loja-2", nome: "Loja / showroom 2", onde: "Home e Sobre nós" },
  { chave: "loja-3", nome: "Loja / showroom 3", onde: "Home e Sobre nós" },
  { chave: "fachada", nome: "Fachada da loja", onde: "Sobre nós e Contato" },
  { chave: "atelie-1", nome: "Ateliê próprio 1", onde: "Sobre nós e Portfólio" },
  { chave: "atelie-2", nome: "Ateliê próprio 2", onde: "Sobre nós e Portfólio" },
  { chave: "producao", nome: "Processo de produção", onde: "Portfólio" },
  { chave: "equipe-instalacao", nome: "Equipe de instalação uniformizada", onde: "Home, Serviços e Portfólio" },
  { chave: "visita-tecnica", nome: "Visita técnica", onde: "Portfólio e Serviços" },
  { chave: "pos-venda", nome: "Pós-venda", onde: "Garantias" },
  { chave: "cortinas-banner", nome: "Banner de Cortinas", onde: "Topo da página Cortinas" },
  { chave: "persianas-banner", nome: "Banner de Persianas", onde: "Topo da página Persianas" },
  { chave: "moveis-banner", nome: "Banner de Móveis", onde: "Topo da página Móveis" },
  { chave: "decoracao-banner", nome: "Banner de Decoração", onde: "Topo da página Decoração" },
  { chave: "servicos-banner", nome: "Banner de Serviços", onde: "Topo da página Serviços" },
];
