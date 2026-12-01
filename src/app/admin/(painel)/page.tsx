import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CabecalhoAdmin, Cartao } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { ESPACOS_FOTO } from "@/lib/fotos";

export const metadata = { title: "Início" };

export default async function Inicio() {
  const { sb, nome } = await exigirAdmin();
  const conta = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);
  const semana = new Date(Date.now() - 7 * 864e5).toISOString();
  const [novos, semanaN, modelos, pecas, rascunhos, fotosSite, textos, recentes] = await Promise.all([
    conta(sb.from("leads").select("id", { count: "exact", head: true }).eq("status", "novo")),
    conta(sb.from("leads").select("id", { count: "exact", head: true }).gte("created_at", semana)),
    conta(sb.from("modelos").select("id", { count: "exact", head: true }).eq("ativo", true)),
    conta(sb.from("pecas").select("id", { count: "exact", head: true }).eq("ativo", true).eq("status", "disponivel")),
    conta(sb.from("posts").select("id", { count: "exact", head: true }).eq("ativo", false)),
    conta(sb.from("fotos").select("id", { count: "exact", head: true }).eq("entidade_tipo", "site")),
    sb.from("config_site").select("rotulo, valor").then((r) => (r.data ?? []).filter((t) => (t.valor ?? "").includes("[[PREENCHER"))),
    sb.from("leads").select("id, nome, cidade, produto, created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  const cards: [string, number, string][] = [
    ["Leads novos", novos, "/admin/leads?status=novo"],
    ["Leads nos últimos 7 dias", semanaN, "/admin/leads"],
    ["Modelos no site", modelos, "/admin/modelos?categoria=cortinas"],
    ["Peças disponíveis", pecas, "/admin/pecas?vitrine=moveis"],
  ];

  return (
    <>
      <CabecalhoAdmin titulo={`Olá${nome ? `, ${nome.split(" ")[0]}` : ""}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([t, n, href]) => (
          <Link key={t} href={href} className="bg-branco p-6 hover:ring-1 hover:ring-preto">
            <p className="font-serif text-5xl">{n}</p>
            <p className="mt-2 text-sm text-cinza">{t}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Cartao titulo="Últimos pedidos de orçamento">
          {!recentes.data?.length ? (
            <p className="text-sm text-cinza">Nenhum ainda.</p>
          ) : (
            <ul className="divide-y divide-linha">
              {recentes.data.map((l) => (
                <li key={l.id} className="flex justify-between gap-4 py-3 text-sm">
                  <span>
                    <span className="font-medium">{l.nome}</span> · {l.cidade}
                    {l.produto && <span className="text-cinza"> · {l.produto}</span>}
                  </span>
                  <span className="shrink-0 text-cinza">{new Date(l.created_at).toLocaleDateString("pt-BR")}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/leads" className="link-sublinhado mt-5">
            Ver todos <ArrowRight className="size-3.5" />
          </Link>
        </Cartao>

        <Cartao titulo="O que falta preencher">
          <ul className="space-y-3 text-sm">
            {textos.map((t) => (
              <li key={t.rotulo}>
                <Link href="/admin/textos" className="underline">
                  {t.rotulo}
                </Link>
              </li>
            ))}
            {fotosSite < ESPACOS_FOTO.length && (
              <li>
                <Link href="/admin/fotos" className="underline">
                  Fotos do site: {ESPACOS_FOTO.length - fotosSite} de {ESPACOS_FOTO.length} sem foto
                </Link>
              </li>
            )}
            {rascunhos > 0 && (
              <li>
                <Link href="/admin/blog" className="underline">
                  {rascunhos} matéria(s) em rascunho no blog
                </Link>
              </li>
            )}
            {!textos.length && fotosSite >= ESPACOS_FOTO.length && !rascunhos && <li className="text-cinza">Tudo em dia.</li>}
          </ul>
        </Cartao>
      </div>
    </>
  );
}
