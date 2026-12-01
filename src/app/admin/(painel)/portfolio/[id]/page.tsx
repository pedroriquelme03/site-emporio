import { notFound } from "next/navigation";
import { Aviso, BotaoConfirmar, CampoImagem, GerenciadorImagens } from "@/components/admin/widgets";
import { AreaTexto, Caixa, Campo, CamposSeo, Cartao, CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import type { Projeto } from "@/lib/types";
import { adicionarImagens, atualizarImagem, excluirImagem, excluirProjeto, reordenarImagens, salvarProjeto } from "../../acoes";

export const metadata = { title: "Projeto" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> };

export default async function EditarProjeto({ params, searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const { id } = await params;
  const { ok } = await searchParams;
  let p: Projeto | null = null;
  let imagens: { id: string; url: string; legenda: string | null }[] = [];
  if (id !== "novo") {
    const [{ data }, { data: imgs }] = await Promise.all([
      sb.from("portfolio").select("*").eq("id", id).maybeSingle(),
      sb.from("portfolio_imagens").select("id, url, legenda, ordem").eq("projeto_id", id).order("ordem"),
    ]);
    if (!data) notFound();
    p = data as Projeto;
    imagens = imgs ?? [];
  }

  return (
    <>
      <CabecalhoAdmin titulo={p?.titulo ?? "Novo projeto"} voltar={{ href: "/admin/portfolio", nome: "Portfólio" }}>
        {p?.publicado && (
          <a href={`/portfolio/${p.slug}`} target="_blank" className="btn-contorno px-5 py-2.5">
            Ver no site
          </a>
        )}
      </CabecalhoAdmin>
      {ok && <Aviso>Projeto salvo.</Aviso>}

      {p && (
        <Cartao titulo="Galeria" className="mb-6">
          <GerenciadorImagens
            imagens={imagens}
            pasta="portfolio"
            onAdicionar={adicionarImagens.bind(null, "portfolio_imagens", p.id)}
            onAtualizar={atualizarImagem.bind(null, "portfolio_imagens")}
            onReordenar={reordenarImagens.bind(null, "portfolio_imagens")}
            onExcluir={excluirImagem.bind(null, "portfolio_imagens")}
          />
        </Cartao>
      )}

      <form action={salvarProjeto} className="grid gap-6">
        {p && <input type="hidden" name="id" value={p.id} />}
        <Cartao titulo="Informações">
          <div className="grid gap-5 md:grid-cols-2">
            <Campo rotulo="Título" nome="titulo" valor={p?.titulo} obrigatorio className="md:col-span-2" placeholder="Ex.: Cortinas wave em apartamento no Centro" />
            <Campo rotulo="Local (bairro / cidade)" nome="local" valor={p?.local} />
            <Campo rotulo="Data do projeto" nome="data_projeto" tipo="date" valor={p?.data_projeto} />
            <AreaTexto rotulo="Resumo" nome="resumo" valor={p?.resumo} linhas={2} className="md:col-span-2" />
            <AreaTexto rotulo="Descrição" nome="descricao" valor={p?.descricao} linhas={8} className="md:col-span-2" dica="Conte o desafio, os produtos usados e o resultado. Aceita Markdown." />
            <CampoImagem nome="capa_url" valorInicial={p?.capa_url} pasta="portfolio" rotulo="Capa" />
            <div className="grid content-start gap-4">
              <Campo rotulo="Ordem" nome="ordem" tipo="number" valor={p?.ordem ?? 0} />
              <Caixa rotulo="Publicado" nome="publicado" marcado={p?.publicado} />
            </div>
          </div>
        </Cartao>
        <Cartao titulo="Google (SEO)">
          <div className="grid gap-5">
            <Campo rotulo="Endereço (slug)" nome="slug" valor={p?.slug} dica="Fica /portfolio/esse-texto." />
            <CamposSeo titulo={p?.seo_titulo} descricao={p?.seo_descricao} />
          </div>
        </Cartao>
        <div className="flex items-center gap-4">
          <button className="btn-preto">Salvar</button>
          {!p && <p className="text-sm text-cinza">Depois de salvar, envie as fotos da galeria.</p>}
        </div>
      </form>

      {p && (
        <div className="mt-10 border-t border-linha pt-6">
          <BotaoConfirmar acao={excluirProjeto.bind(null, p.id)} pergunta={`Excluir o projeto "${p.titulo}"?`}>
            Excluir projeto
          </BotaoConfirmar>
        </div>
      )}
    </>
  );
}
