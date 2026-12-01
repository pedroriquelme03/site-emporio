import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CabecalhoAdmin, Cartao } from "@/components/admin/ui";
import { Aviso, BotaoAcao, BotaoConfirmar } from "@/components/admin/widgets";
import { exigirAdmin } from "@/lib/admin";
import { rotaPeca, VITRINES } from "@/lib/site";
import { excluirPeca, marcarVendido } from "../../acoes";
import { FotosEntidade } from "../../FotosEntidade";
import { FormPeca } from "../FormPeca";

export const metadata = { title: "Editar peça" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; novo?: string }> };

export default async function EditarPeca({ params, searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { data: peca } = await sb.from("pecas").select("*").eq("id", id).maybeSingle();
  if (!peca) notFound();
  const [{ data: categorias }, { data: grupos }, { data: fotos }] = await Promise.all([
    sb.from("categorias").select("id, slug, nome").order("ordem"),
    sb.from("pecas").select("grupo"),
    sb.from("fotos").select("*").eq("entidade_tipo", "peca").eq("entidade_id", id).order("ordem"),
  ]);
  const slugCat = categorias?.find((c) => c.id === peca.categoria_id)?.slug;
  const vitrine = peca.tipo === "sob_medida" || slugCat === "sob_medida" ? "sob_medida" : slugCat === "decoracao" ? "decoracao" : "moveis";
  const vendida = peca.status === "vendido";

  return (
    <>
      <CabecalhoAdmin titulo={peca.nome} voltar={{ href: `/admin/pecas?vitrine=${vitrine}`, nome: VITRINES[vitrine].nome }}>
        {!vendida && peca.ativo && (
          <a href={rotaPeca(peca.slug)} target="_blank" className="btn-contorno px-5 py-2.5">
            <ExternalLink className="size-4" /> Ver no site
          </a>
        )}
        <BotaoAcao acao={marcarVendido.bind(null, peca.id, !vendida)} className={vendida ? "btn-contorno px-5 py-2.5" : "btn-preto px-5 py-2.5"}>
          {vendida ? "Voltar para o site" : "Marcar como vendido"}
        </BotaoAcao>
      </CabecalhoAdmin>
      {vendida && <Aviso tipo="info">Esta peça está marcada como vendida: não aparece no site, na busca nem no Google.</Aviso>}
      {sp.novo && <Aviso>Peça criada. Agora envie as fotos abaixo.</Aviso>}
      {sp.ok && <Aviso>Alterações salvas. O site atualiza em instantes.</Aviso>}

      <Cartao titulo={`Fotos (${fotos?.length ?? 0})`} className="mb-6">
        <FotosEntidade entidade="peca" entidadeId={peca.id} fotos={fotos ?? []} nomePadrao={peca.nome} />
      </Cartao>

      <FormPeca
        peca={peca}
        vitrine={vitrine}
        categorias={categorias ?? []}
        grupos={[...new Set((grupos ?? []).map((g) => g.grupo).filter((g): g is string => Boolean(g)))].sort()}
      />

      <div className="mt-10 border-t border-linha pt-6">
        <BotaoConfirmar
          acao={excluirPeca.bind(null, peca.id, vitrine)}
          pergunta={`Excluir "${peca.nome}" e as fotos? Se ela só foi vendida, use "Marcar como vendido".`}
        >
          Excluir peça
        </BotaoConfirmar>
      </div>
    </>
  );
}
