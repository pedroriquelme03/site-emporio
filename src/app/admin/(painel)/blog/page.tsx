import Link from "next/link";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirEquipe } from "@/lib/admin";
import type { Post } from "@/lib/types";

export const metadata = { title: "Blog" };

export default async function ListaBlog() {
  const { sb } = await exigirEquipe();
  const { data } = await sb
    .from("posts")
    .select("id, titulo, slug, status, assunto, publicado_em, atualizado_em")
    .order("atualizado_em", { ascending: false });
  const posts = (data as Post[]) ?? [];
  return (
    <>
      <CabecalhoAdmin
        titulo="Blog"
        texto="Crie a matéria informando título, assunto e referência. A IA escreve o texto focado em SEO; você revisa, coloca a foto e publica."
      >
        <Link href="/admin/blog/novo" className="btn-preto px-5 py-2.5">
          + Nova matéria
        </Link>
      </CabecalhoAdmin>
      <ul className="divide-y divide-linha bg-branco">
        {posts.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <Link href={`/admin/blog/${p.id}`} className="font-medium hover:underline">
                {p.titulo}
              </Link>
              <p className="text-xs text-cinza">
                {[p.assunto, `atualizado ${new Date(p.atualizado_em).toLocaleDateString("pt-BR")}`].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className={p.status === "publicado" ? "bg-preto px-2 py-1 text-xs text-branco" : "border border-linha px-2 py-1 text-xs"}>
                {p.status === "publicado" ? "Publicado" : "Rascunho"}
              </span>
              {p.status === "publicado" && (
                <a href={`/blog/${p.slug}`} target="_blank" className="text-cinza underline">
                  Ver
                </a>
              )}
              <Link href={`/admin/blog/${p.id}`} className="underline">
                Editar
              </Link>
            </div>
          </li>
        ))}
        {!posts.length && <li className="p-8 text-center text-cinza">Nenhuma matéria ainda.</li>}
      </ul>
    </>
  );
}
