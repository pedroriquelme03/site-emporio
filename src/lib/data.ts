import "server-only";
import { supabasePublico } from "./supabase/public";
import type { Tipo } from "./site";
import type { Categoria, Imagem, Opcao, Post, Produto, Projeto, Servico } from "./types";

// Todas as consultas devolvem lista vazia / null se o Supabase ainda não estiver configurado,
// para o site continuar abrindo durante o desenvolvimento.

const VISIVEL = ["showroom", "encomenda"];

const ordenar = <T extends { ordem: number }>(lista: T[] | null | undefined) =>
  [...(lista ?? [])].sort((a, b) => a.ordem - b.ordem);

type ProdutoBruto = Produto & { produto_imagens?: Imagem[]; produto_opcoes?: { opcoes: Opcao | null }[] };

function montarProduto(p: ProdutoBruto): Produto {
  const { produto_imagens, produto_opcoes, ...resto } = p;
  return {
    ...resto,
    imagens: ordenar(produto_imagens),
    opcoes: ordenar((produto_opcoes ?? []).map((x) => x.opcoes).filter((o): o is Opcao => Boolean(o))),
  };
}

export async function getCategorias(tipo: Tipo): Promise<Categoria[]> {
  const sb = supabasePublico();
  if (!sb) return [];
  const { data } = await sb.from("categorias").select("*").eq("tipo", tipo).eq("ativo", true).order("ordem");
  return (data as Categoria[]) ?? [];
}

export async function getProdutos(tipo: Tipo | Tipo[], opts: { destaque?: boolean; limite?: number } = {}) {
  const sb = supabasePublico();
  if (!sb) return [] as Produto[];
  let q = sb
    .from("produtos")
    .select("*, categoria:categorias(id, nome, slug), produto_imagens(id, url, legenda, tecido, ambientada, ordem)")
    .in("tipo", Array.isArray(tipo) ? tipo : [tipo])
    .in("disponibilidade", VISIVEL)
    .order("destaque", { ascending: false })
    .order("ordem")
    .order("nome");
  if (opts.destaque) q = q.eq("destaque", true);
  if (opts.limite) q = q.limit(opts.limite);
  const { data } = await q;
  return ((data as ProdutoBruto[]) ?? []).map(montarProduto);
}

export async function getProduto(tipo: Tipo, slug: string): Promise<Produto | null> {
  const sb = supabasePublico();
  if (!sb) return null;
  const { data } = await sb
    .from("produtos")
    .select(
      "*, categoria:categorias(id, nome, slug), produto_imagens(id, url, legenda, tecido, ambientada, ordem), produto_opcoes(opcoes(*))",
    )
    .eq("tipo", tipo)
    .eq("slug", slug)
    .in("disponibilidade", VISIVEL)
    .maybeSingle();
  return data ? montarProduto(data as ProdutoBruto) : null;
}

export async function getOpcoes(grupos?: string[]): Promise<Opcao[]> {
  const sb = supabasePublico();
  if (!sb) return [];
  let q = sb.from("opcoes").select("*").order("grupo").order("ordem");
  if (grupos) q = q.in("grupo", grupos);
  const { data } = await q;
  return (data as Opcao[]) ?? [];
}

export async function getServicos(limite?: number): Promise<Servico[]> {
  const sb = supabasePublico();
  if (!sb) return [];
  let q = sb.from("servicos").select("*").eq("ativo", true).order("ordem");
  if (limite) q = q.limit(limite);
  const { data } = await q;
  return (data as Servico[]) ?? [];
}

export async function getServico(slug: string): Promise<Servico | null> {
  const sb = supabasePublico();
  if (!sb) return null;
  const { data } = await sb.from("servicos").select("*").eq("slug", slug).eq("ativo", true).maybeSingle();
  return (data as Servico) ?? null;
}

export async function getProjetos(limite?: number): Promise<Projeto[]> {
  const sb = supabasePublico();
  if (!sb) return [];
  let q = sb
    .from("portfolio")
    .select("*, imagens:portfolio_imagens(id, url, legenda, ordem)")
    .eq("publicado", true)
    .order("ordem")
    .order("data_projeto", { ascending: false });
  if (limite) q = q.limit(limite);
  const { data } = await q;
  return ((data as Projeto[]) ?? []).map((p) => ({ ...p, imagens: ordenar(p.imagens) }));
}

export async function getProjeto(slug: string): Promise<Projeto | null> {
  const sb = supabasePublico();
  if (!sb) return null;
  const { data } = await sb
    .from("portfolio")
    .select("*, imagens:portfolio_imagens(id, url, legenda, ordem)")
    .eq("slug", slug)
    .eq("publicado", true)
    .maybeSingle();
  return data ? { ...(data as Projeto), imagens: ordenar((data as Projeto).imagens) } : null;
}

export async function getPosts(limite?: number): Promise<Post[]> {
  const sb = supabasePublico();
  if (!sb) return [];
  let q = sb
    .from("posts")
    .select("id, titulo, slug, assunto, resumo, capa_url, capa_alt, autor, publicado_em, atualizado_em, seo_descricao")
    .eq("status", "publicado")
    .order("publicado_em", { ascending: false });
  if (limite) q = q.limit(limite);
  const { data } = await q;
  return (data as Post[]) ?? [];
}

export async function getPost(slug: string): Promise<Post | null> {
  const sb = supabasePublico();
  if (!sb) return null;
  const { data } = await sb.from("posts").select("*").eq("slug", slug).eq("status", "publicado").maybeSingle();
  return (data as Post) ?? null;
}

export async function getFotosSite(): Promise<Record<string, { url: string; alt: string | null }>> {
  const sb = supabasePublico();
  if (!sb) return {};
  const { data } = await sb.from("fotos_site").select("chave, url, alt");
  return Object.fromEntries((data ?? []).map((f) => [f.chave, { url: f.url, alt: f.alt }]));
}

/** Lista de modelos sugeridos no campo "Modelo" do formulário de orçamento. */
export async function getModelosFormulario() {
  const [produtos, servicos] = await Promise.all([getIndiceProdutos(), getServicos()]);
  return [
    ...produtos.map((p) => ({ categoria: p.tipo, nome: p.nome })),
    ...servicos.map((s) => ({ categoria: "servico" as const, nome: s.nome })),
  ];
}

/** Para o sitemap e para a lista de modelos do formulário. */
export async function getIndiceProdutos() {
  const sb = supabasePublico();
  if (!sb) return [] as { tipo: Tipo; nome: string; slug: string; atualizado_em: string }[];
  const { data } = await sb
    .from("produtos")
    .select("tipo, nome, slug, atualizado_em")
    .in("disponibilidade", VISIVEL)
    .order("tipo")
    .order("ordem")
    .order("nome");
  return (data as { tipo: Tipo; nome: string; slug: string; atualizado_em: string }[]) ?? [];
}
