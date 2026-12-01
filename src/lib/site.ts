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

export type Tipo = "cortina" | "persiana" | "movel" | "decoracao";

export const TIPOS: Record<Tipo, { nome: string; plural: string; rota: string; descricao: string }> = {
  cortina: {
    nome: "Cortina",
    plural: "Cortinas",
    rota: "/cortinas",
    descricao: "Cortinas sob medida confeccionadas no nosso ateliê, com tecidos decorativos, tela solar e blackout.",
  },
  persiana: {
    nome: "Persiana",
    plural: "Persianas",
    rota: "/persianas",
    descricao: "Persianas rolô, double vision, romana, painel, horizontal e mais, com acionamento manual ou motorizado.",
  },
  movel: {
    nome: "Móvel",
    plural: "Móveis",
    rota: "/moveis",
    descricao: "Móveis à pronta entrega no showroom e modelos sob encomenda, com personalização de medidas e acabamentos.",
  },
  decoracao: {
    nome: "Decoração",
    plural: "Decoração",
    rota: "/decoracao",
    descricao: "Objetos, vasos, luminárias, tapetes e peças de decoração para finalizar o seu ambiente.",
  },
};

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
