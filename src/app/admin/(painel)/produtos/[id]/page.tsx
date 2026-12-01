import { notFound } from "next/navigation";
import { Aviso, BotaoConfirmar, GerenciadorImagens } from "@/components/admin/widgets";
import { CabecalhoAdmin, Cartao } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { TIPOS } from "@/lib/site";
import type { Categoria, Opcao, Produto } from "@/lib/types";
import { adicionarImagens, atualizarImagem, excluirImagem, excluirProduto, reordenarImagens } from "../../acoes";
import { FormProduto } from "../FormProduto";

export const metadata = { title: "Editar produto" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; novo?: string }> };

export default async function EditarProduto({ params, searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const { id } = await params;
  const aviso = await searchParams;

  const { data: produto } = await sb.from("produtos").select("*").eq("id", id).maybeSingle();
  if (!produto) notFound();
  const p = produto as Produto;

  const [{ data: cats }, { data: opcoes }, { data: marc }, { data: interno }, { data: imagens }] = await Promise.all([
    sb.from("categorias").select("*").eq("tipo", p.tipo).order("ordem"),
    sb.from("opcoes").select("*").order("grupo").order("ordem"),
    sb.from("produto_opcoes").select("opcao_id").eq("produto_id", id),
    sb.from("produtos_interno").select("fornecedor, observacoes").eq("produto_id", id).maybeSingle(),
    sb.from("produto_imagens").select("id, url, legenda, tecido, ambientada, ordem").eq("produto_id", id).order("ordem"),
  ]);
  const sobMedida = p.tipo === "cortina" || p.tipo === "persiana";
  const noAr = p.disponibilidade === "showroom" || p.disponibilidade === "encomenda";

  return (
    <>
      <CabecalhoAdmin titulo={p.nome} voltar={{ href: `/admin/produtos?tipo=${p.tipo}`, nome: TIPOS[p.tipo].plural }}>
        {noAr && (
          <a href={`${TIPOS[p.tipo].rota}/${p.slug}`} target="_blank" className="btn-contorno px-5 py-2.5">
            Ver no site
          </a>
        )}
      </CabecalhoAdmin>
      {aviso.novo && <Aviso>Cadastro criado. Agora envie as fotos abaixo.</Aviso>}
      {aviso.ok && <Aviso>Alterações salvas. O site é atualizado em instantes.</Aviso>}

      <Cartao titulo="Fotos" className="mb-6">
        <GerenciadorImagens
          imagens={imagens ?? []}
          pasta={`produtos/${p.tipo}`}
          comTecido={sobMedida || p.tipo === "movel"}
          onAdicionar={adicionarImagens.bind(null, "produto_imagens", id)}
          onAtualizar={atualizarImagem.bind(null, "produto_imagens")}
          onReordenar={reordenarImagens.bind(null, "produto_imagens")}
          onExcluir={excluirImagem.bind(null, "produto_imagens")}
        />
      </Cartao>

      <FormProduto
        tipo={p.tipo}
        produto={p}
        interno={interno}
        categorias={(cats as Categoria[]) ?? []}
        opcoes={(opcoes as Opcao[]) ?? []}
        marcadas={(marc ?? []).map((m) => m.opcao_id)}
      />

      <div className="mt-10 border-t border-linha pt-6">
        <BotaoConfirmar acao={excluirProduto.bind(null, id, p.tipo)} pergunta={`Excluir "${p.nome}" e todas as fotos? Não dá para desfazer. Para só tirar do site, use “Vendido”.`}>
          Excluir definitivamente
        </BotaoConfirmar>
      </div>
    </>
  );
}
