import type { Tipo } from "./site";

export type Disponibilidade = "showroom" | "encomenda" | "vendido" | "oculto";

export interface Categoria {
  id: string;
  tipo: Tipo;
  nome: string;
  slug: string;
  descricao: string | null;
  ordem: number;
  ativo: boolean;
}

export interface Imagem {
  id: string;
  url: string;
  legenda: string | null;
  tecido?: string | null;
  ambientada?: boolean;
  ordem: number;
}

export type GrupoOpcao = "tecido" | "material" | "acionamento" | "prega" | "acabamento" | "cor";

export interface Opcao {
  id: string;
  grupo: GrupoOpcao;
  subtipo: string | null;
  nome: string;
  descricao: string | null;
  imagem_url: string | null;
  ordem: number;
}

export interface Produto {
  id: string;
  tipo: Tipo;
  categoria_id: string | null;
  nome: string;
  slug: string;
  codigo: string | null;
  resumo: string | null;
  descricao: string | null;
  caracteristicas: string[];
  medidas: string | null;
  personalizacao: string | null;
  disponibilidade: Disponibilidade;
  destaque: boolean;
  ordem: number;
  seo_titulo: string | null;
  seo_descricao: string | null;
  atualizado_em: string;
  categoria?: Pick<Categoria, "id" | "nome" | "slug"> | null;
  imagens?: Imagem[];
  opcoes?: Opcao[];
}

export interface Servico {
  id: string;
  nome: string;
  slug: string;
  resumo: string | null;
  descricao: string | null;
  imagem_url: string | null;
  ordem: number;
  ativo: boolean;
  seo_titulo: string | null;
  seo_descricao: string | null;
  atualizado_em: string;
}

export interface Projeto {
  id: string;
  titulo: string;
  slug: string;
  resumo: string | null;
  descricao: string | null;
  local: string | null;
  data_projeto: string | null;
  capa_url: string | null;
  publicado: boolean;
  ordem: number;
  seo_titulo: string | null;
  seo_descricao: string | null;
  atualizado_em: string;
  imagens?: Imagem[];
}

export interface Post {
  id: string;
  titulo: string;
  slug: string;
  assunto: string | null;
  referencia: string | null;
  palavra_chave: string | null;
  resumo: string | null;
  conteudo: string | null;
  capa_url: string | null;
  capa_alt: string | null;
  status: "rascunho" | "publicado";
  seo_titulo: string | null;
  seo_descricao: string | null;
  autor: string | null;
  publicado_em: string | null;
  criado_em: string;
  atualizado_em: string;
}

export type StatusLead = "novo" | "em_atendimento" | "orcamento_enviado" | "fechado" | "perdido";

export interface Lead {
  id: string;
  nome: string;
  whatsapp: string;
  categoria: string | null;
  modelo: string | null;
  necessidade: string | null;
  pagina: string | null;
  origem: string | null;
  utm: Record<string, string> | null;
  status: StatusLead;
  observacoes: string | null;
  criado_em: string;
}
