import Link from "next/link";
import { Cartao, CabecalhoAdmin, STATUS_LEAD } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";

export const metadata = { title: "Início" };

export default async function Inicio() {
  const { sb } = await exigirAdmin();
  const semana = new Date(Date.now() - 7 * 864e5).toISOString();
  const contar = (t: string) => sb.from(t).select("*", { count: "exact", head: true });

  const [novos, semanaLeads, produtos, publicados, recentes] = await Promise.all([
    contar("leads").eq("status", "novo"),
    contar("leads").gte("criado_em", semana),
    sb.from("produtos").select("tipo, disponibilidade"),
    contar("posts").eq("status", "publicado"),
    sb.from("leads").select("id, nome, whatsapp, categoria, modelo, status, criado_em").order("criado_em", { ascending: false }).limit(8),
  ]);

  const porTipo: Record<string, { total: number; showroom: number }> = {};
  (produtos.data ?? []).forEach((p) => {
    if (p.disponibilidade === "vendido" || p.disponibilidade === "oculto") return;
    porTipo[p.tipo] ??= { total: 0, showroom: 0 };
    porTipo[p.tipo].total++;
    if (p.disponibilidade === "showroom") porTipo[p.tipo].showroom++;
  });

  const numeros = [
    { nome: "Leads novos", valor: novos.count ?? 0, href: "/admin/leads?status=novo" },
    { nome: "Leads em 7 dias", valor: semanaLeads.count ?? 0, href: "/admin/leads" },
    { nome: "Móveis no site", valor: porTipo.movel?.total ?? 0, href: "/admin/produtos?tipo=movel" },
    { nome: "Artigos publicados", valor: publicados.count ?? 0, href: "/admin/blog" },
  ];

  return (
    <>
      <CabecalhoAdmin titulo="Início" texto="Resumo do site e dos contatos recebidos." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {numeros.map((n) => (
          <Link key={n.nome} href={n.href} className="bg-branco p-6 transition-shadow hover:shadow-md">
            <p className="sobretitulo text-[10px]">{n.nome}</p>
            <p className="mt-3 font-serif text-5xl">{n.valor}</p>
          </Link>
        ))}
      </div>

      <Cartao titulo="Últimos leads" className="mt-6">
        {recentes.data?.length ? (
          <ul className="divide-y divide-linha">
            {recentes.data.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium">{l.nome}</p>
                  <p className="text-cinza">{[l.categoria, l.modelo].filter(Boolean).join(" · ") || "Sem categoria"}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-cinza">{new Date(l.criado_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span>
                  <span className="border border-linha px-2 py-1 text-xs">{STATUS_LEAD.find((s) => s.valor === l.status)?.nome}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-cinza">Nenhum lead ainda.</p>
        )}
        <Link href="/admin/leads" className="mt-5 inline-block text-sm underline">
          Ver todos os leads
        </Link>
      </Cartao>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Cartao titulo="Atalhos">
          <div className="flex flex-wrap gap-2">
            {[
              ["/admin/produtos/novo?tipo=movel", "+ Móvel"],
              ["/admin/produtos/novo?tipo=decoracao", "+ Decoração"],
              ["/admin/produtos/novo?tipo=cortina", "+ Cortina"],
              ["/admin/produtos/novo?tipo=persiana", "+ Persiana"],
              ["/admin/blog/novo", "+ Matéria do blog"],
              ["/admin/portfolio/novo", "+ Projeto"],
            ].map(([h, n]) => (
              <Link key={h} href={h} className="border border-linha px-3 py-2 text-sm hover:border-preto">
                {n}
              </Link>
            ))}
          </div>
        </Cartao>
        <Cartao titulo="Catálogo no ar">
          <ul className="space-y-1.5 text-sm">
            {[
              ["cortina", "Cortinas"],
              ["persiana", "Persianas"],
              ["movel", "Móveis"],
              ["decoracao", "Decoração"],
            ].map(([t, n]) => (
              <li key={t} className="flex justify-between">
                <span>{n}</span>
                <span className="text-cinza">
                  {porTipo[t]?.total ?? 0}
                  {(t === "movel" || t === "decoracao") && ` (${porTipo[t]?.showroom ?? 0} no showroom)`}
                </span>
              </li>
            ))}
          </ul>
        </Cartao>
      </div>
    </>
  );
}
