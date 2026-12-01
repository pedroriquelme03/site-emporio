"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin, exigirEquipe } from "@/lib/admin";
import type { Foto, StatusLead } from "@/lib/types";
import { slugify } from "@/lib/utils";

// ---------- utilidades ----------
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  const s = typeof v === "string" ? v.trim() : "";
  return s || null;
};
const num = (fd: FormData, k: string) => Number(fd.get(k) ?? 0) || 0;
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";

function falhou(error: { message: string; code?: string } | null, contexto: string) {
  if (!error) return;
  if (error.code === "23505") throw new Error("Já existe um cadastro com esse endereço (slug). Troque o slug e salve de novo.");
  if (error.code === "23503") throw new Error("Não dá para excluir: existem itens ligados a este cadastro.");
  throw new Error(`${contexto}: ${error.message}`);
}

/** Atualiza o site inteiro (listagens, busca, sitemap) depois de qualquer alteração. */
function atualizarSite() {
  revalidatePath("/", "layout");
}

export async function sair() {
  const { sb } = await exigirEquipe();
  await sb.auth.signOut();
  redirect("/admin/login");
}

// ---------- modelos (cortinas e persianas) ----------
export async function salvarModelo(fd: FormData) {
  const { sb } = await exigirAdmin();
  const id = str(fd, "id");
  const nome = str(fd, "nome");
  const categoria_id = str(fd, "categoria_id");
  if (!nome) throw new Error("Informe o nome do modelo.");
  if (!categoria_id) throw new Error("Escolha a categoria.");
  const dados = {
    categoria_id,
    nome,
    slug: slugify(str(fd, "slug") ?? nome),
    descricao_curta: str(fd, "descricao_curta"),
    descricao: str(fd, "descricao"),
    acabamentos: str(fd, "acabamentos"),
    ...(fd.has("foto_capa") ? { foto_capa: str(fd, "foto_capa") } : {}),
    destaque: bool(fd, "destaque"),
    ativo: bool(fd, "ativo"),
    ordem: num(fd, "ordem"),
    seo_title: str(fd, "seo_title"),
    seo_description: str(fd, "seo_description"),
  };
  let modeloId = id;
  if (id) {
    falhou((await sb.from("modelos").update(dados).eq("id", id)).error, "Erro ao salvar");
  } else {
    const { data, error } = await sb.from("modelos").insert(dados).select("id").single();
    falhou(error, "Erro ao criar");
    modeloId = data!.id;
  }

  // Tecidos e acionamentos marcados, cada um com a sua observação
  for (const [tabela, campo, prefixo] of [
    ["modelo_tecidos", "tecido_id", "tecido"],
    ["modelo_acionamentos", "acionamento_id", "acionamento"],
  ] as const) {
    if (!fd.has(`${prefixo}s_enviados`)) continue;
    const marcados = fd.getAll(prefixo).map(String);
    falhou((await sb.from(tabela).delete().eq("modelo_id", modeloId!)).error, "Erro ao salvar opções");
    if (marcados.length) {
      const linhas = marcados.map((oid, ordem) => ({
        modelo_id: modeloId!,
        [campo]: oid,
        observacao: str(fd, `obs_${prefixo}_${oid}`),
        ordem,
      }));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      falhou((await sb.from(tabela).insert(linhas as any)).error, "Erro ao salvar opções");
    }
  }

  atualizarSite();
  redirect(`/admin/modelos/${modeloId}?${id ? "ok" : "novo"}=1`);
}

export async function excluirModelo(id: string, categoria: string) {
  const { sb } = await exigirAdmin();
  await sb.from("fotos").delete().eq("entidade_tipo", "modelo").eq("entidade_id", id);
  falhou((await sb.from("modelos").delete().eq("id", id)).error, "Erro ao excluir");
  atualizarSite();
  redirect(`/admin/modelos?categoria=${categoria}`);
}

// ---------- peças (móveis, decoração, sob medida) ----------
export async function salvarPeca(fd: FormData) {
  const { sb } = await exigirAdmin();
  const id = str(fd, "id");
  const nome = str(fd, "nome");
  const categoria_id = str(fd, "categoria_id");
  if (!nome) throw new Error("Informe o nome da peça.");
  if (!categoria_id) throw new Error("Escolha a categoria.");
  const tipo = str(fd, "tipo") === "sob_medida" ? "sob_medida" : "pronta_entrega";
  const dados = {
    categoria_id,
    nome,
    slug: slugify(str(fd, "slug") ?? nome),
    descricao: str(fd, "descricao"),
    dimensoes: str(fd, "dimensoes"),
    grupo: str(fd, "grupo"),
    tipo,
    status: str(fd, "status") === "vendido" ? "vendido" : "disponivel",
    fornecedor_interno: str(fd, "fornecedor_interno"),
    destaque: bool(fd, "destaque"),
    ativo: bool(fd, "ativo"),
    ordem: num(fd, "ordem"),
    seo_title: str(fd, "seo_title"),
    seo_description: str(fd, "seo_description"),
  };
  let pecaId = id;
  if (id) {
    falhou((await sb.from("pecas").update(dados).eq("id", id)).error, "Erro ao salvar");
  } else {
    const { data, error } = await sb.from("pecas").insert(dados).select("id").single();
    falhou(error, "Erro ao criar");
    pecaId = data!.id;
  }
  atualizarSite();
  redirect(`/admin/pecas/${pecaId}?${id ? "ok" : "novo"}=1`);
}

/** Botão rápido "Marcar como vendido" (e desfazer). A peça sai do site, da busca e do sitemap. */
export async function marcarVendido(id: string, vendido: boolean) {
  const { sb } = await exigirAdmin();
  falhou((await sb.from("pecas").update({ status: vendido ? "vendido" : "disponivel" }).eq("id", id)).error, "Erro ao alterar");
  atualizarSite();
  revalidatePath("/admin/pecas");
}

export async function excluirPeca(id: string, vitrine: string) {
  const { sb } = await exigirAdmin();
  await sb.from("fotos").delete().eq("entidade_tipo", "peca").eq("entidade_id", id);
  falhou((await sb.from("pecas").delete().eq("id", id)).error, "Erro ao excluir");
  atualizarSite();
  redirect(`/admin/pecas?vitrine=${vitrine}`);
}

// ---------- fotos (de qualquer cadastro) ----------
type EntidadeFoto = Foto["entidade_tipo"];
export type NovaFoto = { url: string; largura?: number; altura?: number; alt: string };

export async function adicionarFotos(entidade: EntidadeFoto, entidadeId: string, fotos: NovaFoto[], tipo: Foto["tipo"] = "produto") {
  const { sb } = entidade === "post" ? await exigirEquipe() : await exigirAdmin();
  const { data: ultima } = await sb
    .from("fotos")
    .select("ordem")
    .eq("entidade_tipo", entidade)
    .eq("entidade_id", entidadeId)
    .order("ordem", { ascending: false })
    .limit(1);
  const base = (ultima?.[0]?.ordem ?? -1) + 1;
  const linhas = fotos.map((f, i) => ({
    entidade_tipo: entidade,
    entidade_id: entidadeId,
    url: f.url,
    largura: f.largura ?? null,
    altura: f.altura ?? null,
    alt: f.alt.trim() || "Foto",
    tipo,
    ordem: base + i,
  }));
  falhou((await sb.from("fotos").insert(linhas)).error, "Erro ao adicionar fotos");
  atualizarSite();
}

export async function atualizarFoto(
  id: string,
  campos: { alt?: string; legenda?: string | null; tecido_utilizado?: string | null; tipo?: Foto["tipo"] },
) {
  const { sb } = await exigirEquipe();
  if (campos.alt !== undefined && !campos.alt.trim()) throw new Error("A descrição da foto (texto alternativo) é obrigatória.");
  falhou((await sb.from("fotos").update(campos).eq("id", id)).error, "Erro ao atualizar foto");
  atualizarSite();
}

export async function reordenarFotos(ids: string[]) {
  const { sb } = await exigirEquipe();
  const r = await Promise.all(ids.map((id, ordem) => sb.from("fotos").update({ ordem }).eq("id", id)));
  falhou(r.find((x) => x.error)?.error ?? null, "Erro ao reordenar");
  atualizarSite();
}

export async function excluirFoto(id: string) {
  const { sb } = await exigirEquipe();
  falhou((await sb.from("fotos").delete().eq("id", id)).error, "Erro ao excluir foto");
  atualizarSite();
}

/** Fotos do site (ateliê, loja...): um espaço tem uma foto. Trocar substitui a anterior. */
export async function trocarFotoSite(chave: string, foto: NovaFoto | null) {
  const { sb } = await exigirAdmin();
  falhou((await sb.from("fotos").delete().eq("entidade_tipo", "site").eq("entidade_id", chave)).error, "Erro ao trocar foto");
  if (foto) await adicionarFotos("site", chave, [foto], "ambientado");
  atualizarSite();
  revalidatePath("/admin/fotos");
}

// ---------- tecidos e acionamentos ----------
export async function salvarOpcao(fd: FormData) {
  const { sb } = await exigirAdmin();
  const tabela = str(fd, "tabela") === "acionamentos" ? "acionamentos" : "tecidos";
  const id = str(fd, "id");
  const nome = str(fd, "nome");
  if (!nome) throw new Error("Informe o nome.");
  const base = { nome, slug: slugify(str(fd, "slug") ?? nome), explicacao: str(fd, "explicacao"), ativo: bool(fd, "ativo"), ordem: num(fd, "ordem") };
  const dados = tabela === "tecidos" ? { ...base, icone: str(fd, "icone") } : base;
  const { error } = id ? await sb.from(tabela).update(dados).eq("id", id) : await sb.from(tabela).insert(dados);
  falhou(error, "Erro ao salvar");
  atualizarSite();
  revalidatePath("/admin/tecidos");
}

export async function excluirOpcao(tabela: "tecidos" | "acionamentos", id: string) {
  const { sb } = await exigirAdmin();
  falhou((await sb.from(tabela).delete().eq("id", id)).error, "Erro ao excluir");
  atualizarSite();
  revalidatePath("/admin/tecidos");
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
    descricao_curta: str(fd, "descricao_curta"),
    descricao: str(fd, "descricao"),
    foto: str(fd, "foto"),
    ativo: bool(fd, "ativo"),
    ordem: num(fd, "ordem"),
    seo_title: str(fd, "seo_title"),
    seo_description: str(fd, "seo_description"),
  };
  const { error } = id ? await sb.from("servicos").update(dados).eq("id", id) : await sb.from("servicos").insert(dados);
  falhou(error, "Erro ao salvar serviço");
  atualizarSite();
  redirect("/admin/servicos?ok=1");
}

export async function excluirServico(id: string) {
  const { sb } = await exigirAdmin();
  falhou((await sb.from("servicos").delete().eq("id", id)).error, "Erro ao excluir serviço");
  atualizarSite();
  redirect("/admin/servicos");
}

// ---------- blog (admin e editor) ----------
export async function salvarPost(fd: FormData) {
  const { sb, nome: nomeUsuario } = await exigirEquipe();
  const id = str(fd, "id");
  const titulo = str(fd, "titulo");
  if (!titulo) throw new Error("Informe o título da matéria.");
  const publicar = str(fd, "acao") === "publicar";
  const dados = {
    titulo,
    slug: slugify(str(fd, "slug") ?? titulo),
    resumo: str(fd, "resumo"),
    conteudo: str(fd, "conteudo"),
    capa: str(fd, "capa"),
    capa_alt: str(fd, "capa_alt"),
    autor: str(fd, "autor") ?? nomeUsuario,
    seo_title: str(fd, "seo_title"),
    seo_description: str(fd, "seo_description"),
    ativo: publicar,
    publicado_em: publicar ? (str(fd, "publicado_em") ?? new Date().toISOString()) : str(fd, "publicado_em"),
  };
  if (publicar && dados.capa && !dados.capa_alt) throw new Error("Descreva a foto de capa antes de publicar (texto alternativo).");
  let postId = id;
  if (id) {
    falhou((await sb.from("posts").update(dados).eq("id", id)).error, "Erro ao salvar matéria");
  } else {
    const { data, error } = await sb.from("posts").insert(dados).select("id").single();
    falhou(error, "Erro ao criar matéria");
    postId = data!.id;
  }
  atualizarSite();
  redirect(`/admin/blog/${postId}?ok=${publicar ? "publicado" : "rascunho"}`);
}

export async function excluirPost(id: string) {
  const { sb } = await exigirEquipe();
  falhou((await sb.from("posts").delete().eq("id", id)).error, "Erro ao excluir matéria");
  atualizarSite();
  redirect("/admin/blog");
}

// ---------- textos do site (config_site) ----------
export async function salvarTextos(fd: FormData) {
  const { sb } = await exigirAdmin();
  const linhas = [...fd.entries()]
    .filter(([k]) => k.startsWith("cfg_"))
    .map(([k, v]) => ({ chave: k.slice(4), valor: typeof v === "string" ? v.trim() : "" }));
  const r = await Promise.all(linhas.map((l) => sb.from("config_site").update({ valor: l.valor }).eq("chave", l.chave)));
  falhou(r.find((x) => x.error)?.error ?? null, "Erro ao salvar textos");
  atualizarSite();
  redirect("/admin/textos?ok=1");
}

// ---------- leads ----------
export async function mudarStatusLead(id: string, status: string) {
  const { sb } = await exigirAdmin();
  if (!["novo", "respondido", "fechado"].includes(status)) throw new Error("Status inválido.");
  falhou((await sb.from("leads").update({ status: status as StatusLead }).eq("id", id)).error, "Erro ao atualizar lead");
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function salvarObservacaoLead(id: string, observacoes: string | null, whatsapp: string | null) {
  const { sb } = await exigirAdmin();
  falhou(
    (await sb.from("leads").update({ observacoes, whatsapp: whatsapp?.replace(/\D/g, "") || null }).eq("id", id)).error,
    "Erro ao atualizar lead",
  );
  revalidatePath("/admin/leads");
}

export async function excluirLead(id: string) {
  const { sb } = await exigirAdmin();
  falhou((await sb.from("leads").delete().eq("id", id)).error, "Erro ao excluir lead");
  revalidatePath("/admin/leads");
}
