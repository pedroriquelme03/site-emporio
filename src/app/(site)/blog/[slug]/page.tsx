import Link from "next/link";
import { notFound } from "next/navigation";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Foto } from "@/components/Foto";
import { JsonLd, Migalhas, migalhasJsonLd, Prosa } from "@/components/ui";
import { getPost, getPosts } from "@/lib/data";
import { extrairFaq, markdownParaHtml } from "@/lib/markdown";
import { meta } from "@/lib/seo";
import { absUrl, SITE } from "@/lib/site";
import { cortar, dataBR } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  const p = await getPost((await params).slug);
  if (!p) return { title: "Artigo não encontrado", robots: { index: false } };
  return meta({
    titulo: p.seo_title || p.titulo,
    descricao: p.seo_description || cortar(p.resumo || p.conteudo, 158),
    caminho: `/blog/${p.slug}`,
    imagem: p.capa,
    tipo: "article",
  });
}

export default async function Artigo({ params }: Props) {
  const { slug } = await params;
  const [post, outros] = await Promise.all([getPost(slug), getPosts(4)]);
  if (!post) notFound();
  const relacionados = outros.filter((o) => o.id !== post.id).slice(0, 3);
  const migalhas = [
    { nome: "Início", href: "/" },
    { nome: "Blog", href: "/blog" },
    { nome: post.titulo, href: `/blog/${post.slug}` },
  ];
  // FAQ no JSON-LD só com respostas de verdade (sem [[PREENCHER]])
  const faq = extrairFaq(post.conteudo).filter((f) => !f.resposta.includes("[[PREENCHER"));
  // O título já vai no <h1>; se o texto começar repetindo o título, remove o H1 duplicado.
  const corpo = (post.conteudo ?? "").replace(/^#\s+.+\n+/, "");

  return (
    <>
      <article>
        <header className="pt-28 md:pt-32">
          <div className="container-site max-w-4xl">
            <Migalhas itens={migalhas} />
            {post.publicado_em && (
              <p className="sobretitulo">
                <time dateTime={post.publicado_em}>{dataBR(post.publicado_em)}</time>
              </p>
            )}
            <h1 className="mt-5 text-4xl leading-tight md:text-6xl">{post.titulo}</h1>
            {post.resumo && <p className="mt-6 text-xl leading-relaxed text-cinza">{post.resumo}</p>}
            {post.autor && <p className="mt-6 text-sm text-cinza">Por {post.autor}</p>}
          </div>
          {post.capa && (
            <div className="container-site mt-12 max-w-6xl">
              <Foto src={post.capa} alt={post.capa_alt || post.titulo} priority sizes="(min-width: 1280px) 1152px, 100vw" className="aspect-[16/9]" />
            </div>
          )}
        </header>
        <div className="container-site max-w-3xl py-16 md:py-20">
          <Prosa html={markdownParaHtml(corpo)} />
        </div>
      </article>

      <BlocoOrcamento />

      {relacionados.length > 0 && (
        <section className="py-20">
          <div className="container-site">
            <h2 className="text-4xl">Continue lendo</h2>
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              {relacionados.map((p) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                  <Foto src={p.capa} alt={p.capa_alt || p.titulo} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[4/3]" />
                  <h3 className="mt-5 text-2xl leading-snug group-hover:underline group-hover:decoration-dourado group-hover:underline-offset-4">
                    {p.titulo}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <JsonLd
        dados={[
          migalhasJsonLd(migalhas),
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.titulo,
            description: post.seo_description || post.resumo || undefined,
            image: post.capa ? [post.capa.startsWith("http") ? post.capa : absUrl(post.capa)] : [absUrl("/brand/og-padrao.jpg")],
            datePublished: post.publicado_em,
            dateModified: post.updated_at,
            author: { "@type": post.autor ? "Person" : "Organization", name: post.autor || SITE.nome },
            publisher: { "@type": "Organization", name: SITE.nome, logo: { "@type": "ImageObject", url: absUrl("/brand/logo-completo-preto.png") } },
            mainEntityOfPage: absUrl(`/blog/${post.slug}`),
          },
          ...(faq.length
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.pergunta, acceptedAnswer: { "@type": "Answer", text: f.resposta } })),
                },
              ]
            : []),
        ]}
      />
    </>
  );
}
