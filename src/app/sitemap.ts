import type { MetadataRoute } from "next";
import { getIndiceProdutos, getPosts, getProjetos, getServicos } from "@/lib/data";
import { absUrl, TIPOS } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [produtos, posts, projetos, servicos] = await Promise.all([
    getIndiceProdutos(),
    getPosts(),
    getProjetos(),
    getServicos(),
  ]);

  const fixas: [string, number][] = [
    ["/", 1],
    ["/cortinas", 0.9],
    ["/persianas", 0.9],
    ["/moveis", 0.9],
    ["/decoracao", 0.8],
    ["/servicos", 0.8],
    ["/produtos", 0.7],
    ["/sobre-nos", 0.7],
    ["/portfolio", 0.7],
    ["/garantias", 0.5],
    ["/blog", 0.7],
    ["/contato", 0.6],
    ["/orcamento", 0.6],
  ];

  return [
    ...fixas.map(([p, priority]) => ({ url: absUrl(p), priority, changeFrequency: "weekly" as const })),
    ...produtos.map((p) => ({
      url: absUrl(`${TIPOS[p.tipo].rota}/${p.slug}`),
      lastModified: p.atualizado_em,
      priority: p.tipo === "cortina" || p.tipo === "persiana" ? 0.8 : 0.6,
    })),
    ...servicos.map((s) => ({ url: absUrl(`/servicos/${s.slug}`), lastModified: s.atualizado_em, priority: 0.7 })),
    ...projetos.map((p) => ({ url: absUrl(`/portfolio/${p.slug}`), lastModified: p.atualizado_em, priority: 0.5 })),
    ...posts.map((p) => ({ url: absUrl(`/blog/${p.slug}`), lastModified: p.atualizado_em, priority: 0.6 })),
  ];
}
