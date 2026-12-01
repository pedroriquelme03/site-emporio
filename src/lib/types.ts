import type { Tabela } from "./database.types";

export type SlugCategoria = "cortinas" | "persianas" | "moveis" | "decoracao" | "sob_medida";

export type Categoria = Tabela<"categorias">;
export type Tecido = Tabela<"tecidos">;
export type Acionamento = Tabela<"acionamentos">;
export type Foto = Tabela<"fotos">;
export type Servico = Tabela<"servicos">;
export type Post = Tabela<"posts">;
export type Lead = Tabela<"leads">;
export type ConfigLinha = Tabela<"config_site">;
export type StatusLead = Lead["status"];

/** Tecido ou acionamento de um modelo, com a observação (ex.: tipo de prega). */
export type TecidoDoModelo = Tecido & { observacao: string | null };
export type AcionamentoDoModelo = Acionamento & { observacao: string | null };

export type Modelo = Tabela<"modelos"> & {
  categoria_slug: SlugCategoria;
  fotos: Foto[];
  /** Foto de capa: foto_capa, senão a 1ª ambientada, senão a 1ª foto. */
  capa: { url: string; alt: string } | null;
  tecidos?: TecidoDoModelo[];
  acionamentos?: AcionamentoDoModelo[];
};

/** Peça como o visitante vê (vem da view pecas_publicas: sem fornecedor_interno). */
export type Peca = {
  id: string;
  categoria_id: string;
  categoria_slug: SlugCategoria;
  nome: string;
  slug: string;
  descricao: string | null;
  dimensoes: string | null;
  tipo: "pronta_entrega" | "sob_medida";
  grupo: string | null;
  destaque: boolean;
  seo_title: string | null;
  seo_description: string | null;
  ordem: number;
  created_at: string;
  updated_at: string;
  fotos: Foto[];
  capa: { url: string; alt: string } | null;
};

/** Textos e contatos editáveis no painel (config_site), já com os valores padrão. */
export type Config = {
  endereco: string;
  horario: string;
  whatsapp: string;
  telefone: string;
  instagram: string;
  ano_fundacao: string;
  sobre_resumo: string;
  historia: string;
  garantia: string;
};
