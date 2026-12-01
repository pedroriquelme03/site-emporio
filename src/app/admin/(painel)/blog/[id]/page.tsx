import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { Aviso, BotaoConfirmar } from "@/components/admin/widgets";
import { exigirEquipe } from "@/lib/admin";
import { excluirPost, salvarPost } from "../../acoes";
import { EditorPost } from "../EditorPost";
import { gerarMateria } from "../ia";

export const metadata = { title: "Matéria" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> };

/** /admin/blog/novo ou /admin/blog/<id> */
export default async function Materia({ params, searchParams }: Props) {
  const { sb } = await exigirEquipe();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const novo = id === "novo";
  const { data: post } = novo ? { data: null } : await sb.from("posts").select("*").eq("id", id).maybeSingle();
  if (!novo && !post) notFound();
  return (
    <>
      <CabecalhoAdmin titulo={post?.titulo ?? "Nova matéria"} voltar={{ href: "/admin/blog", nome: "Blog" }}>
        {post?.ativo && (
          <a href={`/blog/${post.slug}`} target="_blank" className="btn-contorno px-5 py-2.5">
            <ExternalLink className="size-4" /> Ver no site
          </a>
        )}
      </CabecalhoAdmin>
      {sp.ok === "publicado" && <Aviso>Matéria publicada. Ela já aparece no blog e no sitemap.</Aviso>}
      {sp.ok === "rascunho" && <Aviso tipo="info">Rascunho salvo. Ele não aparece no site até você publicar.</Aviso>}
      <EditorPost post={post} salvar={salvarPost} gerar={gerarMateria} iaDisponivel={Boolean(process.env.GEMINI_API_KEY)} />
      {post && (
        <div className="mt-10 border-t border-linha pt-6">
          <BotaoConfirmar acao={excluirPost.bind(null, post.id)} pergunta={`Excluir a matéria "${post.titulo}"? Não dá para desfazer.`}>
            Excluir matéria
          </BotaoConfirmar>
        </div>
      )}
    </>
  );
}
