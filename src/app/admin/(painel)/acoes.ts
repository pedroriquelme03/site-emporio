"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin, exigirEquipe } from "@/lib/admin";
import type { Tipo } from "@/lib/site";
import type { StatusLead } from "@/lib/types";
import { slugify } from "@/lib/utils";

// ---------- utilidades ----------
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  const s = typeof v === "string" ? v.trim() : "";
  return s || null;
};
const num = (fd: FormData, k: string) => Number(fd.get(k) ?? 0) || 0;
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
const linhas = (fd: FormData, k: string) =>
  (str(fd, k) ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

function falhou(error: { message: string; code?: string } | null, contexto: string) {
  if (!error) return;
  if (error.code === "23505") throw new Error(`Já existe um registro com esse endereço (slug). Troque o slug e salve de novo.`);
  throw new Error(`${contexto}: ${error.message}`);
}

function atualizarSite() {
  revalidatePath("/", "layout");
}

const TIPOS_VALIDOS: Tipo[] = ["cortina", "persiana", "movel", "decoracao"];

// ---------- sessão ----------
export async function sair() {
  const { sb } = await exigirEquipe();
  await sb.auth.signOut();
  redirect("/admin/login");
}

// ---------- produtos ----------
export async function salvarProduto(fd: FormData) {
  const { sb } = await exigirAdmin();
  const id = str(fd, "id");
  const tipo = str(fd, "tipo") as Tipo;
  if (!TIPOS_VALIDOS.includes(tipo)) throw new Error("Tipo de produto inválido.");
  const nome = str(fd, "nome");
  if (!nome) throw new Error("Informe o nome.");

  const dados = {
    tipo,
    nome,
    slug: slugify(str(fd, "slug") ?? nome),
    categoria_id: str(fd, "categoria_id"),
    codigo: str(fd, "codigo"),
    resumo: str(fd, "resumo"),
    descricao: str(fd, "descricao"),
    caracteristicas: linhas(fd, "caracteristicas"),
    medidas: str(fd, "medidas"),
    personalizacao: str(fd, "personalizacao"),
    disponibilidade: str(fd, "disponibilidade") ?? "encomenda",
    destaque: bool(fd, "destaque"),
    ordem: num(fd, "ordem"),
    seo_titulo: str(fd, "seo_titulo"),
    seo_descricao: str(fd, "seo_descricao"),
  };

  let produtoId = id;
  if (id) {
    const { error } = await sb.from("produtos").update(dados).eq("id", id);
    falhou(error, "Erro ao salvar");
  } else {
    const { data, error } = await sb.from("produtos").insert(dados).select("id").single();
    falhou(error, "Erro ao criar");
    produtoId = data!.id;
  }

  // Dados internos (fornecedor nunca aparece no site)
  const { error: e2 } = await sb
    .from("produtos_interno")
    .upsert({ produto_id: produtoId, fornecedor: str(fd, "fornecedor"), observacoes: str(fd, "observacoes") });
  falhou(e2, "Erro ao salvar dados internos");

  // Opções (tecidos, acionamentos, pregas…)
  if (fd.has("opcoes_enviadas")) {
    const escolhidas = fd.getAll("opcao").map(String);
    await sb.from("produto_opcoes").delete().eq("produto_id", produtoId);
    if (escolhidas.length) {
      const { error: e3 } = await sb
        .from("produto_opcoes")
        .insert(escolhidas.map((opcao_id) => ({ produto_id: produtoId, opcao_id })));
      falhou(e3, "Erro ao salvar opções");
    }
  }

  atualizarSite();
  redirect(id ? `/admin/produtos/${produtoId}?ok=1` : `/admin/produtos/${produtoId}?novo=1`);
}

export async function alterarDisponibilidade(id: string, disponibilidade: string) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("produtos").update({ disponibilidade }).eq("id", id);
  falhou(error, "Erro ao alterar disponibilidade");
  atualizarSite();
  revalidatePath("/admin/produtos");
}

export async function excluirProduto(id: string, tipo: string) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("produtos").delete().eq("id", id);
  falhou(error, "Erro ao excluir");
  atualizarSite();
  redirect(`/admin/produtos?tipo=${tipo}`);
}

// ---------- imagens (produtos e portfólio) ----------
type TabelaImg = "produto_imagens" | "portfolio_imagens";
const PAI: Record<TabelaImg, string> = { produto_imagens: "produto_id", portfolio_imagens: "projeto_id" };

export async function adicionarImagens(tabela: TabelaImg, paiId: string, urls: string[], ambientada = false) {
  const { sb } = await exigirAdmin();
  const { data: atuais } = await sb.from(tabela).select("ordem").eq(PAI[tabela], paiId).order("ordem", { ascending: false }).limit(1);
  const base = (atuais?.[0]?.ordem ?? -1) + 1;
  const linhasImg = urls.map((url, i) => ({
    [PAI[tabela]]: paiId,
    url,
    ordem: base + i,
    ...(tabela === "produto_imagens" ? { ambientada } : {}),
  }));
  const { error } = await sb.from(tabela).insert(linhasImg);
  falhou(error, "Erro ao adicionar imagens");
  atualizarSite();
}

export async function atualizarImagem(
  tabela: TabelaImg,
  id: string,
  campos: { legenda?: string | null; tecido?: string | null; ambientada?: boolean },
) {
  const { sb } = await exigirAdmin();
  const permitido =
    tabela === "produto_imagens" ? campos : { legenda: campos.legenda ?? null };
  const { error } = await sb.from(tabela).update(permitido).eq("id", id);
  falhou(error, "Erro ao atualizar imagem");
  atualizarSite();
}

export async function reordenarImagens(tabela: TabelaImg, ids: string[]) {
  const { sb } = await exigirAdmin();
  await Promise.all(ids.map((id, ordem) => sb.from(tabela).update({ ordem }).eq("id", id)));
  atualizarSite();
}

export async function excluirImagem(tabela: TabelaImg, id: string) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from(tabela).delete().eq("id", id);
  falhou(error, "Erro ao excluir imagem");
  atualizarSite();
}

// ---------- categorias ----------
export async function salvarCategoria(fd: FormData) {
  const { sb } = await exigirAdmin();
  const id = str(fd, "id");
  const nome = str(fd, "nome");
  if (!nome) throw new Error("Informe o nome da categoria.");
  const dados = {
    tipo: str(fd, "tipo"),
    nome,
    slug: slugify(str(fd, "slug") ?? nome),
    descricao: str(fd, "descricao"),
    ordem: num(fd, "ordem"),
    ativo: bool(fd, "ativo"),
  };
  const { error } = id ? await sb.from("categorias").update(dados).eq("id", id) : await sb.from("categorias").insert(dados);
  falhou(error, "Erro ao salvar categoria");
  atualizarSite();
  revalidatePath("/admin/categorias");
}

export async function excluirCategoria(id: string) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("categorias").delete().eq("id", id);
  falhou(error, "Erro ao excluir categoria");
  atualizarSite();
  revalidatePath("/admin/categorias");
}

// ---------- opções técnicas ----------
export async function salvarOpcao(fd: FormData) {
  const { sb } = await exigirAdmin();
  const id = str(fd, "id");
  const nome = str(fd, "nome");
  if (!nome) throw new Error("Informe o nome.");
  const dados = {
    grupo: str(fd, "grupo"),
    subtipo: str(fd, "subtipo"),
    nome,
    descricao: str(fd, "descricao"),
    imagem_url: str(fd, "imagem_url"),
    ordem: num(fd, "ordem"),
  };
  const { error } = id ? await sb.from("opcoes").update(dados).eq("id", id) : await sb.from("opcoes").insert(dados);
  falhou(error, "Erro ao salvar opção");
  atualizarSite();
  revalidatePath("/admin/opcoes");
}

export async function excluirOpcao(id: string) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("opcoes").delete().eq("id", id);
  falhou(error, "Erro ao excluir opção");
  atualizarSite();
  revalidatePath("/admin/opcoes");
}

// ---------- serviços ----------
export async function salvarServico(fd: FormData) {
  const { sb } = await exigirAdmin();
  const id = str(fd, "id");
  const nome = str(fd, "nome");
  if (!nome) throw new Error("Informe o nome do serviço.");
  const dados = {
    nome,
    slug: slugify(str(fd, "slug") ?? nome),
    resumo: str(fd, "resumo"),
    descricao: str(fd, "descricao"),
    imagem_url: str(fd, "imagem_url"),
    ordem: num(fd, "ordem"),
    ativo: bool(fd, "ativo"),
    seo_titulo: str(fd, "seo_titulo"),
    seo_descricao: str(fd, "seo_descricao"),
  };
  const { error } = id ? await sb.from("servicos").update(dados).eq("id", id) : await sb.from("servicos").insert(dados);
  falhou(error, "Erro ao salvar serviço");
  atualizarSite();
  redirect("/admin/servicos?ok=1");
}

export async function excluirServico(id: string) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("servicos").delete().eq("id", id);
  falhou(error, "Erro ao excluir serviço");
  atualizarSite();
  redirect("/admin/servicos");
}

// ---------- portfólio ----------
export async function salvarProjeto(fd: FormData) {
  const { sb } = await exigirAdmin();
  const id = str(fd, "id");
  const titulo = str(fd, "titulo");
  if (!titulo) throw new Error("Informe o título do projeto.");
  const dados = {
    titulo,
    slug: slugify(str(fd, "slug") ?? titulo),
    resumo: str(fd, "resumo"),
    descricao: str(fd, "descricao"),
    local: str(fd, "local"),
    data_projeto: str(fd, "data_projeto"),
    capa_url: str(fd, "capa_url"),
    publicado: bool(fd, "publicado"),
    ordem: num(fd, "ordem"),
    seo_titulo: str(fd, "seo_titulo"),
    seo_descricao: str(fd, "seo_descricao"),
  };
  let projetoId = id;
  if (id) {
    const { error } = await sb.from("portfolio").update(dados).eq("id", id);
    falhou(error, "Erro ao salvar projeto");
  } else {
    const { data, error } = await sb.from("portfolio").insert(dados).select("id").single();
    falhou(error, "Erro ao criar projeto");
    projetoId = data!.id;
  }
  atualizarSite();
  redirect(`/admin/portfolio/${projetoId}?ok=1`);
}

export async function excluirProjeto(id: string) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("portfolio").delete().eq("id", id);
  falhou(error, "Erro ao excluir projeto");
  atualizarSite();
  redirect("/admin/portfolio");
}

// ---------- blog (admin e editor) ----------
export async function salvarPost(fd: FormData) {
  const { sb, nome: nomeUsuario } = await exigirEquipe();
  const id = str(fd, "id");
  const titulo = str(fd, "titulo");
  if (!titulo) throw new Error("Informe o título da matéria.");
  const status = str(fd, "status") === "publicado" ? "publicado" : "rascunho";

  let publicadoEm = str(fd, "publicado_em");
  if (status === "publicado" && !publicadoEm) publicadoEm = new Date().toISOString();

  const dados = {
    titulo,
    slug: slugify(str(fd, "slug") ?? titulo),
    assunto: str(fd, "assunto"),
    referencia: str(fd, "referencia"),
    palavra_chave: str(fd, "palavra_chave"),
    resumo: str(fd, "resumo"),
    conteudo: str(fd, "conteudo"),
    capa_url: str(fd, "capa_url"),
    capa_alt: str(fd, "capa_alt"),
    status,
    seo_titulo: str(fd, "seo_titulo"),
    seo_descricao: str(fd, "seo_descricao"),
    autor: str(fd, "autor") ?? nomeUsuario,
    publicado_em: publicadoEm,
  };

  let postId = id;
  if (id) {
    const { error } = await sb.from("posts").update(dados).eq("id", id);
    falhou(error, "Erro ao salvar matéria");
  } else {
    const { data, error } = await sb.from("posts").insert(dados).select("id").single();
    falhou(error, "Erro ao criar matéria");
    postId = data!.id;
  }
  atualizarSite();
  redirect(`/admin/blog/${postId}?ok=${status}`);
}

export async function excluirPost(id: string) {
  const { sb } = await exigirEquipe();
  const { error } = await sb.from("posts").delete().eq("id", id);
  falhou(error, "Erro ao excluir matéria");
  atualizarSite();
  redirect("/admin/blog");
}

// ---------- leads ----------
export async function atualizarLead(id: string, campos: { status?: StatusLead; observacoes?: string | null }) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("leads").update(campos).eq("id", id);
  falhou(error, "Erro ao atualizar lead");
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function mudarStatusLead(id: string, status: string) {
  await atualizarLead(id, { status: status as StatusLead });
}

export async function excluirLead(id: string) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("leads").delete().eq("id", id);
  falhou(error, "Erro ao excluir lead");
  revalidatePath("/admin/leads");
}

// ---------- fotos do site ----------
export async function salvarFotoSite(chave: string, url: string, alt: string | null) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("fotos_site").upsert({ chave, url, alt, atualizado_em: new Date().toISOString() });
  falhou(error, "Erro ao salvar foto");
  atualizarSite();
  revalidatePath("/admin/fotos");
}

export async function removerFotoSite(chave: string) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("fotos_site").delete().eq("chave", chave);
  falhou(error, "Erro ao remover foto");
  atualizarSite();
  revalidatePath("/admin/fotos");
}
