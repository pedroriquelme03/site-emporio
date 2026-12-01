import { notFound } from "next/navigation";
import { BotaoConfirmar, CampoImagem } from "@/components/admin/widgets";
import { AreaTexto, Caixa, Campo, CamposSeo, Cartao, CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import type { Servico } from "@/lib/types";
import { excluirServico, salvarServico } from "../../acoes";

export const metadata = { title: "Serviço" };

export default async function EditarServico({ params }: { params: Promise<{ id: string }> }) {
  const { sb } = await exigirAdmin();
  const { id } = await params;
  let s: Servico | null = null;
  if (id !== "novo") {
    const { data } = await sb.from("servicos").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    s = data as Servico;
  }

  return (
    <>
      <CabecalhoAdmin titulo={s?.nome ?? "Novo serviço"} voltar={{ href: "/admin/servicos", nome: "Serviços" }} />
      <form action={salvarServico} className="grid gap-6">
        {s && <input type="hidden" name="id" value={s.id} />}
        <Cartao titulo="Informações">
          <div className="grid gap-5 md:grid-cols-2">
            <Campo rotulo="Nome" nome="nome" valor={s?.nome} obrigatorio />
            <Campo rotulo="Ordem" nome="ordem" tipo="number" valor={s?.ordem ?? 0} />
            <AreaTexto rotulo="Resumo" nome="resumo" valor={s?.resumo} linhas={2} className="md:col-span-2" />
            <AreaTexto rotulo="Descrição completa" nome="descricao" valor={s?.descricao} linhas={10} className="md:col-span-2" dica="Aceita Markdown (## subtítulos, - listas, **negrito**)." />
            <CampoImagem nome="imagem_url" valorInicial={s?.imagem_url} pasta="servicos" rotulo="Foto" />
            <Caixa rotulo="Mostrar no site" nome="ativo" marcado={s?.ativo ?? true} />
          </div>
        </Cartao>
        <Cartao titulo="Google (SEO)">
          <div className="grid gap-5">
            <Campo rotulo="Endereço (slug)" nome="slug" valor={s?.slug} dica="Fica /servicos/esse-texto." />
            <CamposSeo titulo={s?.seo_titulo} descricao={s?.seo_descricao} />
          </div>
        </Cartao>
        <div>
          <button className="btn-preto">Salvar</button>
        </div>
      </form>
      {s && (
        <div className="mt-10 border-t border-linha pt-6">
          <BotaoConfirmar acao={excluirServico.bind(null, s.id)} pergunta={`Excluir o serviço "${s.nome}"?`}>
            Excluir serviço
          </BotaoConfirmar>
        </div>
      )}
    </>
  );
}
