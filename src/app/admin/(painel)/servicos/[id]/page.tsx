import { notFound } from "next/navigation";
import { AreaTexto, CabecalhoAdmin, Caixa, Campo, CamposSeo, Cartao } from "@/components/admin/ui";
import { BotaoConfirmar, CampoImagem } from "@/components/admin/widgets";
import { exigirAdmin } from "@/lib/admin";
import { excluirServico, salvarServico } from "../../acoes";

export const metadata = { title: "Serviço" };

/** /admin/servicos/novo ou /admin/servicos/<id> */
export default async function Servico({ params }: { params: Promise<{ id: string }> }) {
  const { sb } = await exigirAdmin();
  const { id } = await params;
  const novo = id === "novo";
  const { data: s } = novo ? { data: null } : await sb.from("servicos").select("*").eq("id", id).maybeSingle();
  if (!novo && !s) notFound();
  return (
    <>
      <CabecalhoAdmin titulo={s?.nome ?? "Novo serviço"} voltar={{ href: "/admin/servicos", nome: "Serviços" }} />
      <form action={salvarServico} className="grid gap-6">
        {s && <input type="hidden" name="id" value={s.id} />}
        <Cartao titulo="Dados do serviço">
          <div className="grid gap-5 md:grid-cols-2">
            <Campo rotulo="Nome" nome="nome" valor={s?.nome} obrigatorio className="md:col-span-2" />
            <AreaTexto rotulo="Frase curta" nome="descricao_curta" valor={s?.descricao_curta} linhas={2} className="md:col-span-2" />
            <AreaTexto rotulo="Descrição" nome="descricao" valor={s?.descricao} linhas={6} className="md:col-span-2" />
            <CampoImagem nome="foto" valorInicial={s?.foto} pasta="servicos" rotulo="Foto do serviço" />
            <div className="grid content-start gap-5">
              <Campo rotulo="Endereço (slug)" nome="slug" valor={s?.slug} dica="Deixe em branco para gerar pelo nome." />
              <Campo rotulo="Ordem" nome="ordem" tipo="number" valor={s?.ordem ?? 0} />
              <Caixa rotulo="Aparece no site" nome="ativo" marcado={s?.ativo ?? true} />
            </div>
          </div>
        </Cartao>
        <Cartao titulo="Google (SEO)">
          <CamposSeo titulo={s?.seo_title} descricao={s?.seo_description} />
        </Cartao>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button type="submit" className="btn-preto">
            Salvar
          </button>
          {s && (
            <BotaoConfirmar acao={excluirServico.bind(null, s.id)} pergunta={`Excluir o serviço "${s.nome}"?`}>
              Excluir serviço
            </BotaoConfirmar>
          )}
        </div>
      </form>
    </>
  );
}
