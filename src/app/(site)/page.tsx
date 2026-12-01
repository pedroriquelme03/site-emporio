import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AtalhosCategorias } from "@/components/Atalhos";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { CartaoModelo, CartaoPeca } from "@/components/catalogo";
import { Foto } from "@/components/Foto";
import { BotaoOrcamento, BotaoWhatsApp } from "@/components/orcamento/Orcamento";
import { TituloSecao } from "@/components/ui";
import { VisiteLoja } from "@/components/VisiteLoja";
import { ETAPAS } from "@/lib/conteudo";
import { getConfig, getFotosSite, getModelos, getPecas, getPosts, getServicos } from "@/lib/data";
import { meta } from "@/lib/seo";
import { VITRINES } from "@/lib/site";
import { cortar, dataBR } from "@/lib/utils";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Loja de cortinas, persianas e móveis em Foz do Iguaçu",
  descricao:
    "Cortinas e persianas sob medida, móveis e decoração em Foz do Iguaçu. Ateliê próprio, visita técnica, instalação com equipe própria, lavagem e manutenção.",
  caminho: "/",
});

export default async function Inicio() {
  const [config, fotos, modelosDestaque, pecasDestaque, servicos, posts] = await Promise.all([
    getConfig(),
    getFotosSite(),
    getModelos(null, { destaque: true, limite: 3 }),
    Promise.all([getPecas("moveis", { destaque: true }), getPecas("decoracao", { destaque: true })]).then(([a, b]) => [...a, ...b].slice(0, 4)),
    getServicos(),
    getPosts(3),
  ]);
  const hero = fotos["home-hero"];

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-preto pb-16 text-branco md:pb-24">
        {hero ? (
          <Image src={hero.url} alt={hero.alt} fill priority sizes="100vw" className="object-cover" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#2a2a2a,#111_60%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />
        <div className="container-site relative">
          <div className="mb-6 flex items-center gap-4">
            <span className="filete" />
            <p className="sobretitulo text-branco/70">Foz do Iguaçu · do projeto à instalação</p>
          </div>
          <h1 className="max-w-4xl text-5xl leading-[1.02] md:text-7xl lg:text-[5.5rem]">
            Cortinas, persianas e móveis para vestir a sua <em className="italic">casa</em>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-branco/75">
            Ateliê próprio, visita técnica e instalação com a nossa equipe. Tudo em um só lugar, em Foz do Iguaçu.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <BotaoOrcamento className="btn-branco">
              Solicitar orçamento <ArrowRight className="size-4" />
            </BotaoOrcamento>
            <BotaoWhatsApp mensagem="Olá! Vim pelo site da Empório." origem="home-hero" className="btn-contorno-claro" />
          </div>
        </div>
      </section>

      {/* Atalhos */}
      <section className="secao">
        <div className="container-site">
          <TituloSecao sobretitulo="Produtos" titulo="O que você procura?" className="mb-14" />
          <AtalhosCategorias fotos={fotos} />
        </div>
      </section>

      {/* Como trabalhamos resumido */}
      <section className="secao bg-preto text-branco">
        <div className="container-site">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <TituloSecao claro sobretitulo="Como trabalhamos" titulo="Do primeiro contato à instalação" />
            <Link href="/como-trabalhamos" className="link-sublinhado text-branco">
              Ver o passo a passo <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <ol className="grid gap-px bg-branco/10 sm:grid-cols-2 lg:grid-cols-4">
            {ETAPAS.map((e, i) => (
              <li key={e.titulo} className="bg-preto p-8">
                <span className="font-serif text-5xl text-dourado">{i + 1}</span>
                <h3 className="mt-6 text-2xl">{e.titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-branco/60">{e.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Destaques */}
      {(modelosDestaque.length > 0 || pecasDestaque.length > 0) && (
        <section className="secao">
          <div className="container-site">
            {modelosDestaque.length > 0 && (
              <>
                <TituloSecao sobretitulo="Destaques" titulo="Modelos sob medida" className="mb-12" />
                <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
                  {modelosDestaque.map((m) => (
                    <CartaoModelo key={m.id} modelo={m} />
                  ))}
                </div>
              </>
            )}
            {pecasDestaque.length > 0 && (
              <div className={modelosDestaque.length ? "mt-24" : ""}>
                <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  <TituloSecao sobretitulo="No showroom" titulo="Peças à pronta entrega" />
                  <Link href={VITRINES.moveis.rota} className="link-sublinhado">
                    Ver o showroom <ArrowRight className="size-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
                  {pecasDestaque.map((p) => (
                    <CartaoPeca key={p.id} peca={p} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Serviços */}
      {servicos.length > 0 && (
        <section className="secao bg-gelo">
          <div className="container-site grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <TituloSecao
                sobretitulo="Serviços"
                titulo="Cuidamos depois da instalação também"
                texto="Lavagem, higienização, manutenção e instalação com a nossa equipe."
              />
              <Foto
                src={fotos.instaladores?.url}
                alt={fotos.instaladores?.alt || "Equipe de instalação"}
                pendente="Equipe de instalação uniformizada"
                className="mt-10 aspect-[4/3]"
              />
            </div>
            <ul className="divide-y divide-linha border-y border-linha lg:col-span-6 lg:col-start-7">
              {servicos.map((s) => (
                <li key={s.id}>
                  <Link href={`/servicos/${s.slug}`} className="group flex items-start justify-between gap-6 py-7">
                    <div>
                      <h3 className="text-3xl">{s.nome}</h3>
                      {s.descricao_curta && <p className="mt-2 text-cinza">{s.descricao_curta}</p>}
                    </div>
                    <ArrowRight className="mt-2 size-5 shrink-0 transition-transform group-hover:translate-x-1" strokeWidth={1.25} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Blog */}
      {posts.length > 0 && (
        <section className="secao">
          <div className="container-site">
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <TituloSecao sobretitulo="Blog" titulo="Dicas para escolher e cuidar" />
              <Link href="/blog" className="link-sublinhado">
                Todos os artigos <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-3">
              {posts.map((p) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                  <Foto src={p.capa} alt={p.capa_alt || p.titulo} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[4/3]" />
                  {p.publicado_em && <p className="sobretitulo mt-6">{dataBR(p.publicado_em)}</p>}
                  <h3 className="mt-3 text-2xl leading-snug group-hover:underline group-hover:decoration-dourado group-hover:underline-offset-4">{p.titulo}</h3>
                  <p className="mt-2 text-sm text-cinza">{cortar(p.resumo, 130)}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <VisiteLoja config={config} foto={fotos["loja-fachada"]} titulo="Visite a loja" />

      <TudoQueFazemos servicos={servicos.map((s) => ({ nome: s.nome, href: `/servicos/${s.slug}` }))} />

      <BlocoOrcamento />
    </>
  );
}

/** Faixa "tudo o que fazemos": a lista completa, para o cliente descobrir o que não sabia que a loja oferece. */
function TudoQueFazemos({ servicos }: { servicos: { nome: string; href: string }[] }) {
  const itens = [
    { nome: "Cortinas sob medida", href: VITRINES.cortinas.rota },
    { nome: "Persianas", href: VITRINES.persianas.rota },
    { nome: "Cortinas e persianas motorizadas", href: VITRINES.persianas.rota },
    { nome: "Móveis à pronta entrega", href: VITRINES.moveis.rota },
    { nome: "Móveis sob medida", href: VITRINES.sob_medida.rota },
    { nome: "Decoração", href: VITRINES.decoracao.rota },
    { nome: "Visita técnica", href: "/como-trabalhamos" },
    ...servicos,
  ];
  return (
    <section aria-labelledby="tudo" className="border-y border-linha py-16">
      <div className="container-site">
        <p id="tudo" className="sobretitulo mb-8 text-center">
          Tudo o que fazemos
        </p>
        <ul className="flex flex-wrap justify-center gap-x-3 gap-y-4 font-serif text-2xl md:text-3xl">
          {itens.map((i, n) => (
            <li key={i.nome} className="flex items-center gap-3">
              {n > 0 && <span aria-hidden="true" className="size-1.5 rounded-full bg-dourado" />}
              <Link href={i.href} className="hover:text-dourado">
                {i.nome}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
