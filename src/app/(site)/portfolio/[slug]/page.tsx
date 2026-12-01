import { notFound } from "next/navigation";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { GradeAmbientes } from "@/components/Galeria";
import { Foto } from "@/components/Foto";
import { JsonLd, Migalhas, migalhasJsonLd, Prosa } from "@/components/ui";
import { getProjeto } from "@/lib/data";
import { markdownParaHtml } from "@/lib/markdown";
import { meta } from "@/lib/seo";
import { cortar, dataBR } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  const p = await getProjeto((await params).slug);
  if (!p) return { title: "Projeto não encontrado", robots: { index: false } };
  return meta({
    titulo: p.seo_titulo || `${p.titulo}${p.local ? ` · ${p.local}` : ""}`,
    descricao: p.seo_descricao || cortar(p.resumo || p.descricao, 158),
    caminho: `/portfolio/${p.slug}`,
    imagem: p.capa_url || p.imagens?.[0]?.url,
  });
}

export default async function Projeto({ params }: Props) {
  const p = await getProjeto((await params).slug);
  if (!p) notFound();
  const migalhas = [
    { nome: "Home", href: "/" },
    { nome: "Portfólio", href: "/portfolio" },
    { nome: p.titulo, href: `/portfolio/${p.slug}` },
  ];
  return (
    <>
      <section className="pt-28 md:pt-32">
        <div className="container-site">
          <Migalhas itens={migalhas} />
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h1 className="max-w-3xl text-5xl md:text-6xl">{p.titulo}</h1>
            <p className="sobretitulo">{[p.local, p.data_projeto && dataBR(p.data_projeto)].filter(Boolean).join(" · ")}</p>
          </div>
          <Foto src={p.capa_url || p.imagens?.[0]?.url} alt={p.titulo} priority sizes="100vw" className="mt-10 aspect-[16/9]" />
        </div>
      </section>
      {(p.resumo || p.descricao) && (
        <section className="py-16 md:py-24">
          <div className="container-site max-w-3xl">
            {p.resumo && <p className="font-serif text-3xl leading-snug">{p.resumo}</p>}
            {p.descricao && <Prosa html={markdownParaHtml(p.descricao)} className="mt-8" />}
          </div>
        </section>
      )}
      {p.imagens && p.imagens.length > 0 && (
        <section className="pb-20 md:pb-28">
          <div className="container-site">
            <GradeAmbientes imagens={p.imagens} nome={p.titulo} />
          </div>
        </section>
      )}
      <BlocoOrcamento origem="projeto" titulo="Quer um projeto assim?" />
      <JsonLd dados={migalhasJsonLd(migalhas)} />
    </>
  );
}
