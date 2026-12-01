import { notFound } from "next/navigation";
import { Aviso, BotaoConfirmar } from "@/components/admin/widgets";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirEquipe } from "@/lib/admin";
import type { Post } from "@/lib/types";
import { excluirPost, salvarPost } from "../../acoes";
import { gerarMateria } from "../ia";
import { EditorPost } from "../EditorPost";

export const metadata = { title: "Matéria" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> };

export default async function EditarPost({ params, searchParams }: Props) {
  const { sb } = await exigirEquipe();
  const { id } = await params;
  const { ok } = await searchParams;
  let post: Post | null = null;
  if (id !== "novo") {
    const { data } = await sb.from("posts").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    post = data as Post;
  }

  return (
    <>
      <CabecalhoAdmin titulo={post?.titulo ?? "Nova matéria"} voltar={{ href: "/admin/blog", nome: "Blog" }}>
        {post?.status === "publicado" && (
          <a href={`/blog/${post.slug}`} target="_blank" className="btn-contorno px-5 py-2.5">
            Ver no site
          </a>
        )}
      </CabecalhoAdmin>
      {ok === "publicado" && <Aviso>Matéria publicada. Ela aparece no blog e no sitemap em instantes.</Aviso>}
      {ok === "rascunho" && <Aviso>Rascunho salvo.</Aviso>}
      <EditorPost post={post} salvar={salvarPost} gerar={gerarMateria} />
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
