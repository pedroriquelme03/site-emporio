import type { Metadata } from "next";
import { absUrl, SITE } from "./site";
import type { Config } from "./types";

/** Metadados padrão de uma página: título, descrição, canonical e Open Graph. */
export function meta({
  titulo,
  descricao,
  caminho,
  imagem,
  tipo = "website",
  semIndex = false,
}: {
  titulo: string;
  descricao: string;
  caminho: string;
  imagem?: string | null;
  tipo?: "website" | "article";
  semIndex?: boolean;
}): Metadata {
  const img = imagem || "/brand/og-padrao.jpg";
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: {
      title: titulo,
      description: descricao,
      url: caminho,
      type: tipo,
      locale: "pt_BR",
      siteName: SITE.nome,
      images: [{ url: img }],
    },
    twitter: { card: "summary_large_image", title: titulo, description: descricao, images: [img] },
    robots: semIndex ? { index: false, follow: false } : undefined,
  };
}

const preenchido = (v: string) => (v && !v.includes("[[PREENCHER") ? v : undefined);

/** Loja local (HomeGoodsStore) com endereço, horário e contatos editáveis no painel. */
export function negocioLocalJsonLd(config: Config) {
  const ano = preenchido(config.ano_fundacao);
  const horario = preenchido(config.horario);
  return {
    "@context": "https://schema.org",
    "@type": "HomeGoodsStore",
    "@id": absUrl("/#loja"),
    name: SITE.nomeCompleto,
    alternateName: SITE.nome,
    description: SITE.descricao,
    url: SITE.url,
    logo: absUrl("/brand/logo-completo-preto.png"),
    image: absUrl("/brand/og-padrao.jpg"),
    telephone: `+55 ${config.telefone}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.endereco.rua,
      addressLocality: SITE.endereco.cidade,
      addressRegion: SITE.endereco.uf,
      addressCountry: SITE.endereco.pais,
    },
    hasMap: SITE.mapsUrl,
    areaServed: ["Foz do Iguaçu", "Santa Terezinha de Itaipu", "São Miguel do Iguaçu", "Medianeira", "Oeste do Paraná"],
    sameAs: [`https://instagram.com/${config.instagram.replace(/^@/, "")}`],
    ...(horario ? { openingHours: horario.split(/\r?\n/).map((l) => l.trim()).filter(Boolean) } : {}),
    ...(ano && /^\d{4}$/.test(ano) ? { foundingDate: ano } : {}),
  };
}

/**
 * Product sem preço: sem "offers", para não exibir valor nos resultados do Google.
 * A marca é sempre a própria loja (nunca o fornecedor).
 */
export function produtoJsonLd(p: { nome: string; descricao?: string | null; caminho: string; imagens: string[]; categoria: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nome,
    description: (p.descricao ?? "").replace(/[#*_>`]/g, "").slice(0, 500) || undefined,
    url: absUrl(p.caminho),
    image: p.imagens.length ? p.imagens.map((i) => (i.startsWith("http") ? i : absUrl(i))) : [absUrl("/brand/og-padrao.jpg")],
    category: p.categoria,
    brand: { "@type": "Brand", name: SITE.nome },
    seller: { "@id": absUrl("/#loja") },
  };
}
