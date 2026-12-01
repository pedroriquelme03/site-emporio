import Link from "next/link";
import { Plus } from "lucide-react";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirEquipe } from "@/lib/admin";

export const metadata = { title: "Blog" };

export default async function Blog() {
  const { sb } = await exigirEquipe();
  const { data: posts } = await sb.from("posts").select("id, titulo, slug, ativo, publicado_em, updated_at").order("updated_at", { ascending: false });
  return (
    <>
      <CabecalhoAdmin titulo="Blog" texto="Escreva, salve como rascunho e publique quando estiver pronto.">
        <Link href="/admin/blog/novo" className="btn-preto px-5 py-2.5">
          <Plus className="size-4" /> Nova matéria
        </Link>
      </CabecalhoAdmin>
      {!posts?.length ? (
        <p className="bg-branco p-10 text-center text-cinza">Nenhuma matéria ainda.</p>
      ) : (
        <ul className="grid gap-3">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/blog/${p.id}`} className="flex items-center justify-between gap-4 bg-branco p-4 hover:ring-1 hover:ring-preto">
                <div>
                  <p className="font-medium">{p.titulo}</p>
                  <p className="text-sm text-cinza">Editado em {new Date(p.updated_at).toLocaleDateString("pt-BR")}</p>
                </div>
                <span className={p.ativo ? "bg-preto px-2 py-1 text-[10px] uppercase tracking-wider text-branco" : "border border-linha px-2 py-1 text-[10px] uppercase tracking-wider text-cinza"}>
                  {p.ativo ? "Publicado" : "Rascunho"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
