import type { MetadataRoute } from "next";
import { getModelos, getPosts, getServicos, getTodasPecas } from "@/lib/data";
import { absUrl, rotaPeca, VITRINES } from "@/lib/site";

export const revalidate = 3600;

/** Gerado do banco. Peças vendidas ou ocultas não entram (vêm da view pecas_publicas). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [modelos, pecas, servicos, posts] = await Promise.all([getModelos(null), getTodasPecas(), getServicos(), getPosts()]);

  const fixas: [string, number][] = [
    ["/", 1],
    [VITRINES.cortinas.rota, 0.9],
    [VITRINES.persianas.rota, 0.9],
    [VITRINES.moveis.rota, 0.8],
    [VITRINES.decoracao.rota, 0.7],
    [VITRINES.sob_medida.rota, 0.7],
    ["/servicos", 0.8],
    ["/como-trabalhamos", 0.7],
    ["/sobre", 0.7],
    ["/produtos", 0.6],
    ["/garantias", 0.5],
    ["/blog", 0.6],
    ["/orcamento", 0.6],
  ];

  return [
    ...fixas.map(([p, priority]) => ({ url: absUrl(p), priority, changeFrequency: "weekly" as const })),
    ...modelos.map((m) => ({
      url: absUrl(`${m.categoria_slug === "persianas" ? VITRINES.persianas.rota : VITRINES.cortinas.rota}/${m.slug}`),
      lastModified: m.updated_at,
      priority: 0.8,
    })),
    ...pecas.map((p) => ({ url: absUrl(rotaPeca(p.slug)), lastModified: p.updated_at, priority: 0.5 })),
    ...servicos.map((s) => ({ url: absUrl(`/servicos/${s.slug}`), lastModified: s.updated_at, priority: 0.7 })),
    ...posts.map((p) => ({ url: absUrl(`/blog/${p.slug}`), lastModified: p.updated_at, priority: 0.6 })),
  ];
}
