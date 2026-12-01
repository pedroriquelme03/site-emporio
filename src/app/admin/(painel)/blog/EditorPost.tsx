"use client";

import { marked } from "marked";
import { useRef, useState, useTransition } from "react";
import { Bold, Eye, Heading2, Heading3, ImagePlus, Link2, List, Loader2, Pencil, Sparkles } from "lucide-react";
import { enviarFotos } from "@/components/admin/imagem";
import { CampoImagem } from "@/components/admin/widgets";
import { SITE } from "@/lib/site";
import type { Post } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";
import type { MateriaGerada, PedidoMateria } from "./ia";

type Props = {
  post: Post | null;
  salvar: (fd: FormData) => Promise<void>;
  gerar: (p: PedidoMateria) => Promise<{ ok: true; materia: MateriaGerada } | { ok: false; erro: string }>;
  iaDisponivel: boolean;
};

export function EditorPost({ post, salvar, gerar, iaDisponivel }: Props) {
  // Pauta (entrada da IA)
  const [assunto, setAssunto] = useState("");
  const [referencia, setReferencia] = useState("");
  const [palavra, setPalavra] = useState("");
  // Matéria
  const [titulo, setTitulo] = useState(post?.titulo ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugManual, setSlugManual] = useState(Boolean(post?.slug));
  const [resumo, setResumo] = useState(post?.resumo ?? "");
  const [conteudo, setConteudo] = useState(post?.conteudo ?? "");
  const [seoTitulo, setSeoTitulo] = useState(post?.seo_title ?? "");
  const [seoDescricao, setSeoDescricao] = useState(post?.seo_description ?? "");
  const [capaAlt, setCapaAlt] = useState(post?.capa_alt ?? "");

  const [gerando, startGerar] = useTransition();
  const [erroIa, setErroIa] = useState("");
  const [previa, setPrevia] = useState(false);
  const [enviandoImg, setEnviandoImg] = useState(false);
  const texto = useRef<HTMLTextAreaElement>(null);
  const inputImg = useRef<HTMLInputElement>(null);

  const slugFinal = slugManual ? slug : slugify(titulo);
  const palavras = conteudo.trim() ? conteudo.trim().split(/\s+/).length : 0;

  function gerarTexto() {
    setErroIa("");
    if (conteudo.trim() && !confirm("Substituir o texto atual pelo texto gerado?")) return;
    startGerar(async () => {
      const r = await gerar({ titulo, assunto, referencia, palavraChave: palavra });
      if (!r.ok) return setErroIa(r.erro);
      const m = r.materia;
      setTitulo(m.titulo);
      if (!slugManual) setSlug(m.slug);
      setPalavra(m.palavra_chave);
      setResumo(m.resumo);
      setConteudo(m.conteudo);
      setSeoTitulo(m.seo_titulo);
      setSeoDescricao(m.seo_descricao);
      if (!capaAlt) setCapaAlt(m.capa_alt);
      setPrevia(true);
    });
  }

  function inserir(antes: string, depois = "", padrao = "") {
    const el = texto.current;
    if (!el) return;
    const { selectionStart: i, selectionEnd: f } = el;
    const sel = conteudo.slice(i, f) || padrao;
    const novo = conteudo.slice(0, i) + antes + sel + depois + conteudo.slice(f);
    setConteudo(novo);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(i + antes.length, i + antes.length + sel.length);
    });
  }

  async function inserirImagem(files: FileList | null) {
    if (!files?.length) return;
    setEnviandoImg(true);
    try {
      const [{ url }] = await enviarFotos([files[0]], "blog");
      const alt = prompt("Descreva a imagem (texto alternativo para o Google):") || titulo;
      inserir(`\n\n![${alt.replace(/[[\]]/g, "")}](${url})\n\n`);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setEnviandoImg(false);
      if (inputImg.current) inputImg.current.value = "";
    }
  }

  const contador = (v: string, ideal: [number, number]) => (
    <span className={cn("text-xs", v.length > ideal[1] ? "text-red-700" : v.length >= ideal[0] ? "text-green-700" : "text-cinza")}>
      {v.length}/{ideal[1]}
    </span>
  );

  return (
    <form action={salvar} className="grid gap-6">
      {post && <input type="hidden" name="id" value={post.id} />}
      {post?.publicado_em && <input type="hidden" name="publicado_em" value={post.publicado_em} />}

      {/* 1. Pauta + IA */}
      <section className="bg-preto p-5 text-branco md:p-7">
        <div className="flex items-center gap-3">
          <Sparkles className="size-5 text-dourado" />
          <h2 className="font-sans text-[12px] font-medium uppercase tracking-[0.2em]">{iaDisponivel ? "Título e rascunho com IA (opcional)" : "Título"}</h2>
        </div>
        <p className={cn("mt-2 text-sm text-branco/60", !iaDisponivel && "hidden")}>
          Preencha título, assunto e referência. O texto sai pronto para SEO (subtítulos, perguntas frequentes, links internos e
          descrição para o Google). Revise sempre antes de publicar.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="rotulo text-branco/60" htmlFor="titulo">
              Título da matéria
            </label>
            <input
              id="titulo"
              name="titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
              placeholder="Ex.: Blackout ou tela solar: qual escolher para o quarto?"
              className="campo border-branco/20 bg-transparent text-branco placeholder:text-branco/30 focus:border-branco"
            />
          </div>
          {iaDisponivel && (<>
          <div>
            <label className="rotulo text-branco/60" htmlFor="assunto">
              Assunto
            </label>
            <input
              id="assunto"
              name="assunto"
              value={assunto}
              onChange={(e) => setAssunto(e.target.value)}
              placeholder="Ex.: diferenças entre blackout e tela solar"
              className="campo border-branco/20 bg-transparent text-branco placeholder:text-branco/30 focus:border-branco"
            />
          </div>
          <div>
            <label className="rotulo text-branco/60" htmlFor="palavra_chave">
              Palavra-chave principal <span className="normal-case tracking-normal opacity-60">(opcional)</span>
            </label>
            <input
              id="palavra_chave"
              name="palavra_chave"
              value={palavra}
              onChange={(e) => setPalavra(e.target.value)}
              placeholder="Ex.: cortina blackout Foz do Iguaçu"
              className="campo border-branco/20 bg-transparent text-branco placeholder:text-branco/30 focus:border-branco"
            />
          </div>
          <div className="md:col-span-2">
            <label className="rotulo text-branco/60" htmlFor="referencia">
              Referência
            </label>
            <textarea
              id="referencia"
              name="referencia"
              value={referencia}
              onChange={(e) => setReferencia(e.target.value)}
              rows={3}
              placeholder="Cole um link (https://…) ou um texto de apoio, anotações, dados técnicos…"
              className="campo resize-y border-branco/20 bg-transparent text-branco placeholder:text-branco/30 focus:border-branco"
            />
          </div>
          </>)}
        </div>
        <div className={cn("mt-5 flex flex-wrap items-center gap-4", !iaDisponivel && "hidden")}>
          <button type="button" onClick={gerarTexto} disabled={gerando} className="btn-branco">
            {gerando ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {gerando ? "Escrevendo… (até 1 min)" : conteudo ? "Gerar novamente" : "Gerar matéria"}
          </button>
          {erroIa && <p className="text-sm text-dourado">{erroIa}</p>}
        </div>
      </section>

      {/* 2. Texto */}
      <section className="bg-branco p-5 md:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-sans text-[12px] font-medium uppercase tracking-[0.2em] text-cinza">Texto da matéria</h2>
          <span className="text-xs text-cinza">{palavras} palavras</span>
        </div>
        <div className="mb-5">
          <label className="rotulo" htmlFor="resumo">
            Resumo (aparece abaixo do título e nos cards)
          </label>
          <textarea id="resumo" name="resumo" value={resumo} onChange={(e) => setResumo(e.target.value)} rows={2} className="campo resize-y" maxLength={400} />
        </div>
        <div className="flex flex-wrap items-center gap-1 border border-b-0 border-linha bg-gelo p-1.5">
          <Ferramenta onClick={() => inserir("\n## ", "\n", "Subtítulo")} titulo="Subtítulo">
            <Heading2 className="size-4" />
          </Ferramenta>
          <Ferramenta onClick={() => inserir("\n### ", "\n", "Subtítulo menor")} titulo="Subtítulo menor">
            <Heading3 className="size-4" />
          </Ferramenta>
          <Ferramenta onClick={() => inserir("**", "**", "negrito")} titulo="Negrito">
            <Bold className="size-4" />
          </Ferramenta>
          <Ferramenta onClick={() => inserir("\n- ", "", "item")} titulo="Lista">
            <List className="size-4" />
          </Ferramenta>
          <Ferramenta onClick={() => inserir("[", "](/orcamento)", "texto do link")} titulo="Link">
            <Link2 className="size-4" />
          </Ferramenta>
          <Ferramenta onClick={() => inputImg.current?.click()} titulo="Inserir imagem">
            {enviandoImg ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          </Ferramenta>
          <input ref={inputImg} type="file" accept="image/*" className="hidden" onChange={(e) => inserirImagem(e.target.files)} />
          <button
            type="button"
            onClick={() => setPrevia((v) => !v)}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase tracking-wider hover:bg-branco"
          >
            {previa ? <Pencil className="size-3.5" /> : <Eye className="size-3.5" />} {previa ? "Editar" : "Pré-visualizar"}
          </button>
        </div>
        <textarea
          ref={texto}
          name="conteudo"
          value={conteudo}
          onChange={(e) => setConteudo(e.target.value)}
          rows={24}
          className={cn("campo resize-y font-mono text-[13px] leading-relaxed", previa && "hidden")}
          placeholder="Escreva aqui ou gere com a IA. Use ## para subtítulos."
        />
        {previa && (
          <div
            className="prosa max-h-[70vh] overflow-y-auto border border-linha p-6 md:p-10"
            dangerouslySetInnerHTML={{ __html: marked.parse(conteudo || "_Sem texto ainda._", { async: false }) as string }}
          />
        )}
      </section>

      {/* 3. Capa */}
      <section className="grid gap-5 bg-branco p-5 md:grid-cols-2 md:p-7">
        <CampoImagem nome="capa" valorInicial={post?.capa} pasta="blog" rotulo="Foto de capa" proporcao="aspect-[16/9]" />
        <div className="grid content-start gap-5">
          <div>
            <label className="rotulo" htmlFor="capa_alt">
              Descrição da foto de capa
            </label>
            <input id="capa_alt" name="capa_alt" value={capaAlt} onChange={(e) => setCapaAlt(e.target.value)} className="campo" />
          </div>
          <div>
            <label className="rotulo" htmlFor="autor">
              Autor
            </label>
            <input id="autor" name="autor" defaultValue={post?.autor ?? ""} placeholder="Deixe em branco para usar seu nome" className="campo" />
          </div>
        </div>
      </section>

      {/* 4. SEO */}
      <section className="bg-branco p-5 md:p-7">
        <h2 className="mb-5 font-sans text-[12px] font-medium uppercase tracking-[0.2em] text-cinza">Google (SEO)</h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="grid content-start gap-5">
            <div>
              <div className="flex justify-between">
                <label className="rotulo" htmlFor="slug">
                  Endereço (URL)
                </label>
              </div>
              <div className="flex items-center border border-linha bg-gelo pl-3 text-sm text-cinza focus-within:border-preto">
                /blog/
                <input
                  id="slug"
                  name="slug"
                  value={slugFinal}
                  onChange={(e) => {
                    setSlugManual(true);
                    setSlug(slugify(e.target.value));
                  }}
                  className="w-full bg-branco px-2 py-3 text-preto focus:outline-none"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between">
                <label className="rotulo" htmlFor="seo_titulo">
                  Título no Google
                </label>
                {contador(seoTitulo || titulo, [40, 60])}
              </div>
              <input id="seo_titulo" name="seo_title" value={seoTitulo} onChange={(e) => setSeoTitulo(e.target.value)} placeholder={titulo} className="campo" maxLength={80} />
            </div>
            <div>
              <div className="flex justify-between">
                <label className="rotulo" htmlFor="seo_descricao">
                  Descrição no Google
                </label>
                {contador(seoDescricao, [140, 160])}
              </div>
              <textarea id="seo_descricao" name="seo_description" value={seoDescricao} onChange={(e) => setSeoDescricao(e.target.value)} rows={3} className="campo resize-y" maxLength={200} />
            </div>
          </div>
          <div>
            <p className="rotulo">Prévia no Google</p>
            <div className="border border-linha p-5 font-[Arial,sans-serif]">
              <p className="text-xs text-[#4d5156]">
                {SITE.url.replace(/^https?:\/\//, "")} › blog › {slugFinal || "…"}
              </p>
              <p className="mt-1 line-clamp-1 text-[19px] leading-snug text-[#1a0dab]">
                {(seoTitulo || titulo || "Título da matéria") + " | Empório das Cortinas · Foz do Iguaçu"}
              </p>
              <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#4d5156]">
                {seoDescricao || resumo || "A descrição da matéria aparece aqui."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap gap-3 border-t border-linha bg-gelo/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
        <button type="submit" name="acao" value="rascunho" className="btn-contorno">
          Salvar rascunho
        </button>
        <button type="submit" name="acao" value="publicar" className="btn-preto">
          {post?.ativo ? "Atualizar publicação" : "Publicar"}
        </button>
      </div>
    </form>
  );
}

function Ferramenta({ onClick, titulo, children }: { onClick: () => void; titulo: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} title={titulo} aria-label={titulo} className="p-2 hover:bg-branco">
      {children}
    </button>
  );
}
