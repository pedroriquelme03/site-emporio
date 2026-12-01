import Link from "next/link";
import { Foto } from "@/components/Foto";
import { CabecalhoPagina, Vazio } from "@/components/ui";
import { getPosts } from "@/lib/data";
import { meta } from "@/lib/seo";
import { cortar, dataBR } from "@/lib/utils";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Blog: dicas de cortinas, persianas e decoração",
  descricao:
    "Dicas para escolher cortinas e persianas, tecidos, cuidados, lavagem e decoração, escritas pela equipe da Empório das Cortinas de Foz do Iguaçu.",
  caminho: "/blog",
});

export default async function Blog() {
  const posts = await getPosts();
  const [destaque, ...resto] = posts;
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Blog"
        titulo="Dicas, tendências e cuidados."
        texto="Conteúdo para ajudar você a escolher, cuidar e aproveitar melhor cada ambiente."
      />
      <section className="py-20 md:py-28">
        <div className="container-site">
          {!destaque ? (
            <Vazio titulo="Em breve, novos artigos." />
          ) : (
            <>
              <Link href={`/blog/${destaque.slug}`} className="group grid items-center gap-8 md:grid-cols-2 md:gap-14">
                <Foto src={destaque.capa_url} alt={destaque.capa_alt || destaque.titulo} priority className="aspect-[4/3]" />
                <div>
                  <p className="sobretitulo">
                    {[destaque.assunto, dataBR(destaque.publicado_em)].filter(Boolean).join(" · ")}
                  </p>
                  <h2 className="mt-4 text-4xl leading-tight group-hover:underline group-hover:decoration-dourado group-hover:underline-offset-8 md:text-5xl">
                    {destaque.titulo}
                  </h2>
                  <p className="mt-5 text-lg text-cinza">{cortar(destaque.resumo || destaque.seo_descricao, 220)}</p>
                  <span className="link-sublinhado mt-8">Ler artigo</span>
                </div>
              </Link>
              {resto.length > 0 && (
                <div className="mt-24 grid gap-x-8 gap-y-14 border-t border-linha pt-16 md:grid-cols-2 lg:grid-cols-3">
                  {resto.map((p) => (
                    <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                      <Foto src={p.capa_url} alt={p.capa_alt || p.titulo} sizes="(min-width: 1024px) 33vw, 50vw" className="aspect-[4/3]" />
                      <p className="sobretitulo mt-5 text-[10px]">{[p.assunto, dataBR(p.publicado_em)].filter(Boolean).join(" · ")}</p>
                      <h2 className="mt-2 text-2xl leading-snug group-hover:underline group-hover:decoration-dourado group-hover:underline-offset-4">
                        {p.titulo}
                      </h2>
                      <p className="mt-2 text-sm text-cinza">{cortar(p.resumo || p.seo_descricao, 140)}</p>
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
