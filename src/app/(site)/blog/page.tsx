import Link from "next/link";
import { Foto } from "@/components/Foto";
import { CabecalhoPagina, Vazio } from "@/components/ui";
import { getPosts } from "@/lib/data";
import { meta } from "@/lib/seo";
import { cortar, dataBR } from "@/lib/utils";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Blog: dicas de cortinas, persianas e decoração",
  descricao: "Como escolher tecidos, cuidar das cortinas e decorar a casa, com dicas da equipe da Empório em Foz do Iguaçu.",
  caminho: "/blog",
});

export default async function Blog() {
  const posts = await getPosts();
  const [destaque, ...resto] = posts;
  return (
    <>
      <CabecalhoPagina sobretitulo="Blog" titulo="Dicas para escolher e cuidar" texto="Tecidos, persianas, conservação e decoração, explicados por quem faz." />
      <section className="secao">
        <div className="container-site">
          {!destaque ? (
            <Vazio titulo="Em breve" texto="Os primeiros artigos estão sendo preparados." />
          ) : (
            <>
              <Link href={`/blog/${destaque.slug}`} className="group grid items-center gap-8 md:grid-cols-2 md:gap-14">
                <Foto src={destaque.capa} alt={destaque.capa_alt || destaque.titulo} priority className="aspect-[4/3]" />
                <div>
                  {destaque.publicado_em && <p className="sobretitulo">{dataBR(destaque.publicado_em)}</p>}
                  <h2 className="mt-4 text-4xl leading-tight group-hover:underline group-hover:decoration-dourado group-hover:underline-offset-8 md:text-5xl">
                    {destaque.titulo}
                  </h2>
                  <p className="mt-5 text-lg text-cinza">{cortar(destaque.resumo || destaque.seo_description, 220)}</p>
                  <span className="link-sublinhado mt-8">Ler artigo</span>
                </div>
              </Link>
              {resto.length > 0 && (
                <div className="mt-24 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
                  {resto.map((p) => (
                    <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                      <Foto src={p.capa} alt={p.capa_alt || p.titulo} sizes="(min-width: 1024px) 33vw, 50vw" className="aspect-[4/3]" />
                      {p.publicado_em && <p className="sobretitulo mt-6">{dataBR(p.publicado_em)}</p>}
                      <h3 className="mt-3 text-3xl leading-snug group-hover:underline group-hover:decoration-dourado group-hover:underline-offset-4">
                        {p.titulo}
                      </h3>
                      <p className="mt-3 text-cinza">{cortar(p.resumo || p.seo_description, 140)}</p>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
