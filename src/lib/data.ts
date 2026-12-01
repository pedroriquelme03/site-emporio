import "server-only";
import { cache } from "react";
import { fonte } from "./db/fonte";
import { SITE } from "./site";
import type {
  Acionamento,
  AcionamentoDoModelo,
  Categoria,
  Config,
  Foto,
  Modelo,
  Peca,
  Post,
  Servico,
  SlugCategoria,
  Tecido,
  TecidoDoModelo,
} from "./types";
import { normalizar } from "./utils";

// Todas as consultas devolvem lista vazia / null se não houver banco,
// para o site continuar abrindo durante o desenvolvimento.

const ORDEM = [{ coluna: "ordem" }, { coluna: "nome" }];

// ---------------------------------------------------------------------
// Textos editáveis (config_site)
// ---------------------------------------------------------------------
const PADRAO: Config = {
  endereco: `${SITE.endereco.rua} · ${SITE.endereco.bairro} · ${SITE.endereco.cidade} · ${SITE.endereco.uf}`,
  horario: SITE.horario,
  whatsapp: SITE.whatsapp,
  telefone: SITE.telefoneExibicao,
  instagram: SITE.instagramUsuario,
  ano_fundacao: "[[PREENCHER: ano de fundação]]",
  sobre_resumo: "[[PREENCHER: texto institucional (quem somos, especialidades)]]",
  historia: "[[PREENCHER: história da loja]]",
  garantia: "[[PREENCHER: termos da garantia]]",
};

export const getConfig = cache(async (): Promise<Config> => {
  const linhas = await fonte().ler<{ chave: string; valor: string | null }>("config_site", { colunas: ["chave", "valor"] });
  const cfg = { ...PADRAO };
  for (const l of linhas) {
    if (l.chave in cfg && l.valor?.trim()) cfg[l.chave as keyof Config] = l.valor.trim();
  }
  cfg.whatsapp = cfg.whatsapp.replace(/\D/g, "") || SITE.whatsapp;
  return cfg;
});

/** true se o texto ainda é um marcador [[PREENCHER: ...]] */
export const pendente = (texto: string | null | undefined) => !texto || /\[\[PREENCHER/.test(texto);

// ---------------------------------------------------------------------
// Categorias, fotos
// ---------------------------------------------------------------------
export const getCategorias = cache(async () => {
  const lista = await fonte().ler<Categoria>("categorias", { ordem: ORDEM });
  return new Map(lista.map((c) => [c.id, c]));
});

async function slugDaCategoria(id: string) {
  return ((await getCategorias()).get(id)?.slug ?? "moveis") as SlugCategoria;
}

async function idDaCategoria(slug: SlugCategoria) {
  for (const c of (await getCategorias()).values()) if (c.slug === slug) return c.id;
  return null;
}

async function fotosDe(entidade: Foto["entidade_tipo"], ids: string[]) {
  const mapa = new Map<string, Foto[]>();
  if (!ids.length) return mapa;
  const fotos = await fonte().ler<Foto>("fotos", {
    eq: { entidade_tipo: entidade },
    em: { entidade_id: ids },
    ordem: [{ coluna: "ordem" }, { coluna: "created_at" }],
  });
  for (const f of fotos) {
    if (!mapa.has(f.entidade_id)) mapa.set(f.entidade_id, []);
    mapa.get(f.entidade_id)!.push(f);
  }
  return mapa;
}

const capaDe = (fotos: Foto[], fixa?: string | null, nome = "") => {
  if (fixa) return { url: fixa, alt: nome };
  const f = fotos.find((x) => x.tipo === "ambientado") ?? fotos[0];
  return f ? { url: f.url, alt: f.alt || nome } : null;
};

/** Fotos institucionais (ateliê, loja, equipe...), indexadas pela chave do espaço. */
export const getFotosSite = cache(async () => {
  const fotos = await fonte().ler<Foto>("fotos", { eq: { entidade_tipo: "site" }, ordem: [{ coluna: "ordem" }] });
  const mapa: Record<string, { url: string; alt: string }> = {};
  for (const f of fotos) mapa[f.entidade_id] ??= { url: f.url, alt: f.alt };
  return mapa;
});

// ---------------------------------------------------------------------
// Cortinas e persianas (modelos)
// ---------------------------------------------------------------------
type ModeloBruto = Omit<Modelo, "categoria_slug" | "fotos" | "capa" | "tecidos" | "acionamentos">;

async function montarModelos(lista: ModeloBruto[]): Promise<Modelo[]> {
  const fotos = await fotosDe("modelo", lista.map((m) => m.id));
  return Promise.all(
    lista.map(async (m) => {
      const f = fotos.get(m.id) ?? [];
      return { ...m, categoria_slug: await slugDaCategoria(m.categoria_id), fotos: f, capa: capaDe(f, m.foto_capa, m.nome) };
    }),
  );
}

export async function getModelos(categoria: "cortinas" | "persianas" | null, opts: { destaque?: boolean; limite?: number } = {}) {
  const eq: Record<string, string | boolean> = {};
  if (categoria) {
    const id = await idDaCategoria(categoria);
    if (!id) return [];
    eq.categoria_id = id;
  }
  if (opts.destaque) eq.destaque = true;
  const lista = await fonte().ler<ModeloBruto>("modelos", { eq, ordem: ORDEM, limite: opts.limite });
  return montarModelos(lista);
}

export async function getModelo(categoria: "cortinas" | "persianas", slug: string): Promise<Modelo | null> {
  const id = await idDaCategoria(categoria);
  if (!id) return null;
  const [bruto] = await fonte().ler<ModeloBruto>("modelos", { eq: { categoria_id: id, slug }, limite: 1 });
  if (!bruto) return null;
  const [modelo] = await montarModelos([bruto]);

  const [mt, ma, tecidos, acionamentos] = await Promise.all([
    fonte().ler<{ tecido_id: string; observacao: string | null; ordem: number }>("modelo_tecidos", {
      eq: { modelo_id: modelo.id },
      ordem: [{ coluna: "ordem" }],
    }),
    fonte().ler<{ acionamento_id: string; observacao: string | null; ordem: number }>("modelo_acionamentos", {
      eq: { modelo_id: modelo.id },
      ordem: [{ coluna: "ordem" }],
    }),
    getTecidos(),
    getAcionamentos(),
  ]);
  modelo.tecidos = mt
    .map((x) => {
      const t = tecidos.find((t) => t.id === x.tecido_id);
      return t ? ({ ...t, observacao: x.observacao } satisfies TecidoDoModelo) : null;
    })
    .filter((x): x is TecidoDoModelo => x !== null);
  modelo.acionamentos = ma
    .map((x) => {
      const a = acionamentos.find((a) => a.id === x.acionamento_id);
      return a ? ({ ...a, observacao: x.observacao } satisfies AcionamentoDoModelo) : null;
    })
    .filter((x): x is AcionamentoDoModelo => x !== null);
  return modelo;
}

export const getTecidos = cache(() => fonte().ler<Tecido>("tecidos", { ordem: ORDEM }));
export const getAcionamentos = cache(() => fonte().ler<Acionamento>("acionamentos", { ordem: ORDEM }));

// ---------------------------------------------------------------------
// Móveis, decoração e sob medida (peças). Sempre pela view pecas_publicas:
// só disponíveis e sem fornecedor.
// ---------------------------------------------------------------------
type PecaBruta = Omit<Peca, "fotos" | "capa">;

async function montarPecas(lista: PecaBruta[]): Promise<Peca[]> {
  const fotos = await fotosDe("peca", lista.map((p) => p.id));
  return lista.map((p) => {
    const f = fotos.get(p.id) ?? [];
    return { ...p, fotos: f, capa: capaDe(f, null, p.nome) };
  });
}

export const getTodasPecas = cache(async () => {
  const lista = await fonte().ler<PecaBruta>("pecas_publicas", { ordem: ORDEM });
  return montarPecas(lista);
});

/**
 * Peças de uma vitrine.
 * - moveis / decoracao: pronta entrega daquela categoria
 * - sob_medida: todas as de tipo sob medida (de qualquer categoria)
 */
export async function getPecas(vitrine: "moveis" | "decoracao" | "sob_medida", opts: { destaque?: boolean; limite?: number } = {}) {
  let lista = (await getTodasPecas()).filter((p) =>
    vitrine === "sob_medida" ? p.tipo === "sob_medida" || p.categoria_slug === "sob_medida" : p.categoria_slug === vitrine && p.tipo === "pronta_entrega",
  );
  if (opts.destaque) lista = lista.filter((p) => p.destaque);
  return opts.limite ? lista.slice(0, opts.limite) : lista;
}

export async function getPeca(slug: string) {
  return (await getTodasPecas()).find((p) => p.slug === slug) ?? null;
}

/** Para onde mandar quem abre o link de uma peça vendida (ou null se ela nunca existiu). */
export async function categoriaDaPecaIndisponivel(slug: string): Promise<SlugCategoria | null> {
  try {
    return (await fonte().rpc<SlugCategoria | null>("categoria_da_peca_indisponivel", { p_slug: slug })) ?? null;
  } catch {
    return null;
  }
}

export const ehSobMedida = (p: Pick<Peca, "tipo" | "categoria_slug">) => p.tipo === "sob_medida" || p.categoria_slug === "sob_medida";

/** Busca simples: separa o que é pronta entrega do que é sob medida. */
export async function buscarPecas(termo: string) {
  const palavras = normalizar(termo).split(/\s+/).filter((p) => p.length > 1);
  if (!palavras.length) return { prontaEntrega: [] as Peca[], sobMedida: [] as Peca[] };
  const achou = (await getTodasPecas()).filter((p) => {
    const texto = normalizar([p.nome, p.grupo, p.descricao, p.dimensoes].join(" "));
    return palavras.every((w) => texto.includes(w) || texto.includes(w.replace(/s$/, "")));
  });
  return { prontaEntrega: achou.filter((p) => !ehSobMedida(p)), sobMedida: achou.filter(ehSobMedida) };
}

// ---------------------------------------------------------------------
// Serviços, blog
// ---------------------------------------------------------------------
export const getServicos = cache(async (limite?: number) =>
  fonte().ler<Servico>("servicos", { ordem: ORDEM, limite }),
);

export async function getServico(slug: string) {
  return (await getServicos()).find((s) => s.slug === slug) ?? null;
}

const COLUNAS_LISTA_POST = ["id", "titulo", "slug", "resumo", "capa", "capa_alt", "autor", "publicado_em", "updated_at", "seo_title", "seo_description"];

export async function getPosts(limite?: number) {
  return fonte().ler<Post>("posts", {
    colunas: COLUNAS_LISTA_POST,
    ordem: [{ coluna: "publicado_em", asc: false }],
    limite,
  });
}

export async function getPost(slug: string) {
  const [post] = await fonte().ler<Post>("posts", { eq: { slug }, limite: 1 });
  return post ?? null;
}

// ---------------------------------------------------------------------
// Formulário de orçamento: opções do campo "Modelo ou necessidade"
// ---------------------------------------------------------------------
export type OpcoesFormulario = Record<"cortina" | "persiana" | "movel" | "decoracao" | "servico", { grupo: string; itens: string[] }[]>;

export const getOpcoesFormulario = cache(async (): Promise<OpcoesFormulario> => {
  const [tecidos, cortinas, persianas, pecas, servicos] = await Promise.all([
    getTecidos(),
    getModelos("cortinas"),
    getModelos("persianas"),
    getTodasPecas(),
    getServicos(),
  ]);
  const necessidades = tecidos.length ? tecidos.map((t) => t.nome) : ["Decorativo", "Tela solar", "Blackout"];
  const grupos = (cat: SlugCategoria) => [...new Set(pecas.filter((p) => p.categoria_slug === cat && p.grupo).map((p) => p.grupo!))];
  return {
    cortina: [
      { grupo: "Necessidade", itens: necessidades },
      { grupo: "Modelos", itens: cortinas.map((m) => m.nome) },
    ],
    persiana: [
      { grupo: "Necessidade", itens: necessidades },
      { grupo: "Modelos", itens: persianas.map((m) => m.nome) },
    ],
    movel: [{ grupo: "Tipo de móvel", itens: [...new Set([...grupos("moveis"), ...grupos("sob_medida")])] }],
    decoracao: [{ grupo: "Tipo de peça", itens: grupos("decoracao") }],
    servico: [{ grupo: "Serviços", itens: servicos.map((s) => s.nome) }],
  };
});
