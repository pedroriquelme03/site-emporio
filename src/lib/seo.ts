import type { Metadata } from "next";
import { absUrl, SITE } from "./site";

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

export function negocioLocalJsonLd() {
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
    telephone: SITE.telefone,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.endereco.rua,
      addressLocality: SITE.endereco.cidade,
      addressRegion: SITE.endereco.uf,
      addressCountry: SITE.endereco.pais,
    },
    areaServed: ["Foz do Iguaçu", "Santa Terezinha de Itaipu", "São Miguel do Iguaçu", "Medianeira", "Oeste do Paraná"],
    sameAs: [SITE.instagram],
    ...(SITE.anoFundacao ? { foundingDate: String(SITE.anoFundacao) } : {}),
  };
}
