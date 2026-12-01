import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CabecalhoAdmin, Cartao } from "@/components/admin/ui";
import { Aviso, BotaoConfirmar } from "@/components/admin/widgets";
import { exigirAdmin } from "@/lib/admin";
import { VITRINES } from "@/lib/site";
import { excluirModelo } from "../../acoes";
import { FotosEntidade } from "../../FotosEntidade";
import { FormModelo } from "../FormModelo";

export const metadata = { title: "Editar modelo" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; novo?: string }> };

export default async function EditarModelo({ params, searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { data: modelo } = await sb.from("modelos").select("*").eq("id", id).maybeSingle();
  if (!modelo) notFound();
  const [{ data: cat }, { data: tecidos }, { data: acionamentos }, { data: mt }, { data: ma }, { data: fotos }] = await Promise.all([
    sb.from("categorias").select("slug").eq("id", modelo.categoria_id).single(),
    sb.from("tecidos").select("id, nome, explicacao").order("ordem"),
    sb.from("acionamentos").select("id, nome, explicacao").order("ordem"),
    sb.from("modelo_tecidos").select("tecido_id, observacao").eq("modelo_id", id),
    sb.from("modelo_acionamentos").select("acionamento_id, observacao").eq("modelo_id", id),
    sb.from("fotos").select("*").eq("entidade_tipo", "modelo").eq("entidade_id", id).order("ordem"),
  ]);
  const categoria = cat?.slug === "persianas" ? "persianas" : "cortinas";
  const v = VITRINES[categoria];

  return (
    <>
      <CabecalhoAdmin titulo={modelo.nome} voltar={{ href: `/admin/modelos?categoria=${categoria}`, nome: v.nome }}>
        <a href={`${v.rota}/${modelo.slug}`} target="_blank" className="btn-contorno px-5 py-2.5">
          <ExternalLink className="size-4" /> Ver no site
        </a>
      </CabecalhoAdmin>
      {sp.novo && <Aviso>Modelo criado. Agora envie as fotos abaixo.</Aviso>}
      {sp.ok && <Aviso>Alterações salvas. O site atualiza em instantes.</Aviso>}

      <Cartao titulo={`Fotos (${fotos?.length ?? 0})`} className="mb-6">
        <FotosEntidade entidade="modelo" entidadeId={modelo.id} fotos={fotos ?? []} nomePadrao={modelo.nome} comTecido />
      </Cartao>

      <FormModelo
        modelo={modelo}
        categoriaId={modelo.categoria_id}
        tecidos={tecidos ?? []}
        acionamentos={acionamentos ?? []}
        tecidosDoModelo={(mt ?? []).map((x) => ({ id: x.tecido_id, observacao: x.observacao }))}
        acionamentosDoModelo={(ma ?? []).map((x) => ({ id: x.acionamento_id, observacao: x.observacao }))}
      />

      <div className="mt-10 border-t border-linha pt-6">
        <BotaoConfirmar acao={excluirModelo.bind(null, modelo.id, categoria)} pergunta={`Excluir "${modelo.nome}" e todas as fotos? Para só esconder do site, desmarque "Aparece no site".`}>
          Excluir modelo
        </BotaoConfirmar>
      </div>
    </>
  );
}
