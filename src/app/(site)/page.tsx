import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Foto } from "@/components/Foto";
import { TituloSecao } from "@/components/ui";
import { DIFERENCIAIS, ETAPAS } from "@/lib/conteudo";
import { getFotosSite, getPosts, getServicos } from "@/lib/data";
import { meta } from "@/lib/seo";
import { SITE, TIPOS, whatsappLink, type Tipo } from "@/lib/site";
import { cortar, dataBR } from "@/lib/utils";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Cortinas, Persianas e Móveis em Foz do Iguaçu",
  descricao:
    "Cortinas e persianas sob medida, móveis e decoração em Foz do Iguaçu. Ateliê próprio, visita técnica, instalação com equipe própria e pós-venda. Peça seu orçamento.",
  caminho: "/",
});

const CATEGORIAS_HOME: { tipo: Tipo; foto: string }[] = [
  { tipo: "cortina", foto: "categoria-cortinas" },
  { tipo: "persiana", foto: "categoria-persianas" },
  { tipo: "movel", foto: "categoria-moveis" },
  { tipo: "decoracao", foto: "categoria-decoracao" },
];

export default async function Home() {
  const [fotos, servicos, posts] = await Promise.all([getFotosSite(), getServicos(6), getPosts(3)]);
  const banner = fotos["home-banner"];

  return (
    <>
      {/* Banner principal */}
      <section className="relative flex min-h-[100svh] items-end bg-preto text-branco">
        {banner ? (
          <Image src={banner.url} alt={banner.alt || "Ambiente com cortinas Empório das Cortinas"} fill priority sizes="100vw" className="object-cover" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,#2a2a2a_0%,#111_60%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/40" />
        <div className="container-site relative pb-20 pt-40 md:pb-28">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-4">
              <span className="filete" />
              <p className="sobretitulo text-branco/70">Foz do Iguaçu · desde o projeto até a instalação</p>
            </div>
            <h1 className="text-[2.75rem] leading-[1.02] sm:text-6xl md:text-7xl lg:text-[5.5rem]">
              Cortinas, persianas e móveis <em className="font-normal italic">sob medida</em> para a sua casa.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-branco/75">
              Ateliê próprio, visita técnica e equipe de instalação própria. Um único lugar para vestir as janelas e
              compor cada ambiente.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/orcamento" className="btn-branco">
                Solicitar orçamento <ArrowRight className="size-4" />
              </Link>
              <a href={whatsappLink("Olá! Vim pelo site e gostaria de atendimento.")} target="_blank" rel="noopener" className="btn-contorno-claro">
                Falar no WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Categorias */}
      <section className="py-24 md:py-32">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <TituloSecao sobretitulo="Produtos" titulo="Tudo para o seu ambiente, em um só lugar." />
            <Link href="/produtos" className="link-sublinhado shrink-0">
              Ver todos <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIAS_HOME.map(({ tipo, foto }) => (
              <Link key={tipo} href={TIPOS[tipo].rota} className="group relative block">
                <Foto
                  src={fotos[foto]?.url}
                  alt={fotos[foto]?.alt || TIPOS[tipo].plural}
                  escuro
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[3/4] transition-transform duration-700 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-branco">
                  <h3 className="text-3xl">{TIPOS[tipo].plural}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-branco/70">{TIPOS[tipo].descricao}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]">
                    Conhecer <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Diferenciais */}
      <section className="bg-preto py-24 text-branco md:py-32">
        <div className="container-site grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <TituloSecao
              claro
              sobretitulo="Por que a Empório"
              titulo="Estrutura própria do primeiro contato ao pós-venda."
              texto="Não terceirizamos o que é essencial. Do ateliê à instalação, quem cuida do seu projeto é a nossa equipe."
            />
            <Foto
              src={fotos["equipe-instalacao"]?.url}
              alt={fotos["equipe-instalacao"]?.alt || "Equipe de instalação da Empório das Cortinas"}
              escuro
              rotulo="Equipe de instalação"
              className="mt-12 aspect-[4/3]"
            />
          </div>
          <div className="grid content-start gap-px bg-branco/10 sm:grid-cols-2 lg:col-span-7">
            {DIFERENCIAIS.map((d, i) => (
              <div key={d.titulo} className="bg-preto p-8 md:p-10">
                <span className="font-serif text-lg text-dourado">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-2xl md:text-3xl">{d.titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-branco/60">{d.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Serviços */}
      {servicos.length > 0 && (
        <section className="py-24 md:py-32">
          <div className="container-site">
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <TituloSecao
                sobretitulo="Serviços"
                titulo="Cuidamos do seu produto depois da entrega."
                texto="Lavagem, higienização, manutenção, instalação e motorização com a nossa equipe."
              />
              <Link href="/servicos" className="link-sublinhado shrink-0">
                Todos os serviços <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <ul className="mt-14 grid border-t border-linha md:grid-cols-2 lg:grid-cols-3">
              {servicos.map((s) => (
                <li key={s.id} className="border-b border-linha md:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0">
                  <Link href={`/servicos/${s.slug}`} className="group flex h-full flex-col p-8 transition-colors hover:bg-gelo">
                    <h3 className="text-2xl">{s.nome}</h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-cinza">{s.resumo}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]">
                      Saiba mais <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Fotos da loja */}
      <section className="bg-gelo py-24 md:py-32">
        <div className="container-site">
          <TituloSecao
            centro
            sobretitulo="Showroom"
            titulo="Venha ver, tocar e escolher de perto."
            texto={`${SITE.endereco.rua} · ${SITE.endereco.bairro} · ${SITE.endereco.cidade}`}
          />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {["loja-1", "loja-2", "loja-3"].map((k, i) => (
              <Foto
                key={k}
                src={fotos[k]?.url}
                alt={fotos[k]?.alt || "Showroom da Empório das Cortinas em Foz do Iguaçu"}
                rotulo="Showroom"
                sizes="(min-width: 768px) 33vw, 100vw"
                className={i === 1 ? "aspect-[3/4] md:mt-12" : "aspect-[3/4]"}
              />
            ))}
          </div>
          <div className="mt-12 text-center">
            <a href={SITE.mapsUrl} target="_blank" rel="noopener" className="btn-contorno">
              Como chegar
            </a>
          </div>
        </div>
      </section>

      {/* Etapas */}
      <section className="py-24 md:py-32">
        <div className="container-site">
          <TituloSecao
            sobretitulo="Como trabalhamos"
            titulo="Do primeiro contato à instalação."
            texto="Um processo claro, acompanhado de perto pela nossa equipe em cada etapa."
          />
          <ol className="mt-16 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {ETAPAS.map((e, i) => (
              <li key={e.titulo} className="border-t border-preto pt-6">
                <span className="font-serif text-5xl text-dourado">{i + 1}</span>
                <h3 className="mt-3 text-2xl">{e.titulo}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-cinza">{e.texto}</p>
              </li>
            ))}
          </ol>
          <div className="mt-16">
            <Link href="/portfolio" className="link-sublinhado">
              Veja projetos executados <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Blog */}
      {posts.length > 0 && (
        <section className="border-t border-linha py-24 md:py-32">
          <div className="container-site">
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <TituloSecao sobretitulo="Blog" titulo="Dicas e inspirações." />
              <Link href="/blog" className="link-sublinhado shrink-0">
                Todos os artigos <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="mt-14 grid gap-10 md:grid-cols-3">
              {posts.map((p) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                  <Foto src={p.capa_url} alt={p.capa_alt || p.titulo} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[4/3]" />
                  <p className="sobretitulo mt-5 text-[10px]">{dataBR(p.publicado_em)}</p>
                  <h3 className="mt-2 text-2xl leading-snug group-hover:underline group-hover:decoration-dourado group-hover:underline-offset-4">
                    {p.titulo}
                  </h3>
                  <p className="mt-2 text-sm text-cinza">{cortar(p.resumo, 130)}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA final */}
      <section className="bg-preto py-24 text-branco md:py-28">
        <div className="container-site flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
          <h2 className="max-w-2xl text-4xl md:text-6xl">Vamos começar o seu projeto?</h2>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/orcamento" className="btn-branco">
              Solicitar orçamento
            </Link>
            <a href={whatsappLink("Olá! Gostaria de um orçamento.")} target="_blank" rel="noopener" className="btn-contorno-claro">
              WhatsApp {SITE.telefoneExibicao}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
