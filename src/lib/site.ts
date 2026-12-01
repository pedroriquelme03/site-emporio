export const SITE = {
  nome: "Empório das Cortinas",
  nomeCompleto: "Empório das Cortinas e Móveis",
  descricao:
    "Cortinas e persianas sob medida, móveis e decoração em Foz do Iguaçu. Ateliê próprio, visita técnica, instalação com equipe própria e pós-venda.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? process.env.NEXT_PUBLIC_WHATSAPP ?? "554535264647").replace(/\D/g, ""),
  telefone: "+55 45 3526-4647",
  telefoneExibicao: "(45) 3526-4647",
  instagram: "https://instagram.com/emporiodascortinasemoveis",
  instagramUsuario: "@emporiodascortinasemoveis",
  endereco: {
    rua: "Av. José Maria de Brito, 2094",
    bairro: "Jardim Princesa Diana",
    cidade: "Foz do Iguaçu",
    uf: "PR",
    pais: "BR",
  },
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Av.%20Jos%C3%A9%20Maria%20de%20Brito%2C%202094%20-%20Jardim%20Princesa%20Diana%2C%20Foz%20do%20Igua%C3%A7u%20-%20PR",
  mapsEmbed:
    "https://www.google.com/maps?q=Av.%20Jos%C3%A9%20Maria%20de%20Brito%2C%202094%2C%20Foz%20do%20Igua%C3%A7u%20-%20PR&output=embed",
  // Valores padrão. O painel (/admin/textos) sobrescreve via config_site.
  horario: "[[PREENCHER: horário de atendimento]]",
  // Preencha quando a loja confirmar. Enquanto for null, o site não mostra o ano.
  anoFundacao: null as number | null,
};

/** Valores do campo "Produto" do formulário de orçamento. */
export type ProdutoForm = "cortina" | "persiana" | "movel" | "decoracao" | "servico";

export const PRODUTOS_FORM: { valor: ProdutoForm; nome: string }[] = [
  { valor: "cortina", nome: "Cortina" },
  { valor: "persiana", nome: "Persiana" },
  { valor: "movel", nome: "Móvel" },
  { valor: "decoracao", nome: "Decoração" },
  { valor: "servico", nome: "Serviço (lavagem, manutenção, instalação)" },
];

/** As cinco vitrines do site. */
export const VITRINES = {
  cortinas: {
    nome: "Cortinas",
    rota: "/cortinas",
    produto: "cortina",
    descricao: "Sob medida, confeccionadas no nosso ateliê, com tecidos decorativos, tela solar e blackout.",
  },
  persianas: {
    nome: "Persianas",
    rota: "/persianas",
    produto: "persiana",
    descricao: "Rolô, double vision e outros modelos, com acionamento manual ou motorizado.",
  },
  moveis: {
    nome: "Móveis",
    rota: "/moveis",
    produto: "movel",
    descricao: "Peças à pronta entrega no showroom, para ver de perto e levar para casa.",
  },
  decoracao: {
    nome: "Decoração",
    rota: "/decoracao",
    produto: "decoracao",
    descricao: "Objetos, vasos e luminárias escolhidos para completar o ambiente.",
  },
  sob_medida: {
    nome: "Sob medida",
    rota: "/sob-medida",
    produto: "movel",
    descricao: "Fabricamos em tamanho especial e personalizado.",
  },
} as const satisfies Record<string, { nome: string; rota: string; produto: ProdutoForm; descricao: string }>;

export type Vitrine = keyof typeof VITRINES;

export const rotaPeca = (slug: string) => `/produto/${slug}`;

export type ItemMenu = { nome: string; href: string; filhos?: { nome: string; href: string }[] };

export const NAV: ItemMenu[] = [
  { nome: "Início", href: "/" },
  { nome: "Sobre nós", href: "/sobre" },
  {
    nome: "Produtos",
    href: "/produtos",
    filhos: [
      { nome: "Cortinas", href: "/cortinas" },
      { nome: "Persianas", href: "/persianas" },
      { nome: "Móveis", href: "/moveis" },
      { nome: "Decoração", href: "/decoracao" },
      { nome: "Sob medida", href: "/sob-medida" },
    ],
  },
  { nome: "Serviços", href: "/servicos" },
  { nome: "Como trabalhamos", href: "/como-trabalhamos" },
  { nome: "Blog", href: "/blog" },
];

/** O item "Orçamento" do menu é o botão de destaque no cabeçalho. */
export const NAV_ORCAMENTO = { nome: "Orçamento", href: "/orcamento" };

export function whatsappLink(mensagem: string, numero = SITE.whatsapp) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

export function absUrl(path = "/") {
  return SITE.url + (path.startsWith("/") ? path : "/" + path);
}
