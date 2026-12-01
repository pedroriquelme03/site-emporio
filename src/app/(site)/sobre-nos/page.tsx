import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Foto } from "@/components/Foto";
import { CabecalhoPagina, TituloSecao } from "@/components/ui";
import { DIFERENCIAIS } from "@/lib/conteudo";
import { getFotosSite } from "@/lib/data";
import { meta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Sobre nós: loja de cortinas e móveis em Foz do Iguaçu",
  descricao:
    "Conheça a Empório das Cortinas e Móveis, loja de cortinas, persianas, móveis e decoração em Foz do Iguaçu, com ateliê próprio, showroom e equipe de instalação.",
  caminho: "/sobre-nos",
});

export default async function SobreNos() {
  const fotos = await getFotosSite();
  const anos = SITE.anoFundacao ? new Date().getFullYear() - SITE.anoFundacao : null;

  return (
    <>
      <CabecalhoPagina
        sobretitulo="Sobre nós"
        titulo={
          <>
            A loja de cortinas, persianas e móveis de <em className="italic">Foz do Iguaçu</em>.
          </>
        }
      />

      <section className="py-20 md:py-28">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <TituloSecao sobretitulo="Nossa história" titulo="Feito à mão, pensado para cada casa." />
            <div className="prosa mt-8">
              {SITE.anoFundacao ? (
                <p>
                  Desde {SITE.anoFundacao}, a {SITE.nomeCompleto} ajuda famílias e empresas de Foz do Iguaçu e região a
                  transformar seus ambientes com cortinas, persianas, móveis e decoração.
                  {anos && anos > 1 ? ` São ${anos} anos de experiência no mercado.` : ""}
                </p>
              ) : (
                <p>
                  A {SITE.nomeCompleto} ajuda famílias e empresas de Foz do Iguaçu e região a transformar seus
                  ambientes com cortinas, persianas, móveis e decoração.
                </p>
              )}
              <p>
                Nosso diferencial é ter estrutura própria em todas as etapas: atendimento no showroom, visita técnica,
                confecção no nosso ateliê, instalação com equipe própria e acompanhamento depois da entrega. Assim
                garantimos acabamento, prazo e cuidado com cada detalhe.
              </p>
              <p>
                No showroom, na {SITE.endereco.rua}, você encontra tecidos, modelos de persianas e uma seleção de móveis
                e peças de decoração para ver de perto, com atendimento de consultoras que acompanham o seu projeto do
                início ao fim.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <Foto src={fotos.fachada?.url} alt={fotos.fachada?.alt || "Fachada da Empório das Cortinas em Foz do Iguaçu"} rotulo="Fachada" className="col-span-2 aspect-[16/10]" />
            <Foto src={fotos["loja-1"]?.url} alt={fotos["loja-1"]?.alt || "Showroom"} rotulo="Showroom" className="aspect-square" />
            <Foto src={fotos["atelie-1"]?.url} alt={fotos["atelie-1"]?.alt || "Ateliê próprio"} rotulo="Ateliê" className="aspect-square" />
          </div>
        </div>
      </section>

      <section className="bg-preto py-20 text-branco md:py-28">
        <div className="container-site">
          <TituloSecao claro sobretitulo="Diferenciais" titulo="Estrutura e equipe próprias." />
          <div className="mt-14 grid gap-px bg-branco/10 sm:grid-cols-2 lg:grid-cols-3">
            {DIFERENCIAIS.map((d) => (
              <div key={d.titulo} className="bg-preto p-8 md:p-10">
                <h3 className="text-2xl md:text-3xl">{d.titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-branco/60">{d.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-site">
          <TituloSecao sobretitulo="Estrutura" titulo="Showroom, ateliê e equipe." />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              ["loja-2", "Showroom"],
              ["atelie-2", "Ateliê"],
              ["equipe-instalacao", "Equipe de instalação"],
            ].map(([k, r]) => (
              <Foto key={k} src={fotos[k]?.url} alt={fotos[k]?.alt || r} rotulo={r} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[4/5]" />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-linha py-20">
        <div className="container-site flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-4xl">Visite o nosso showroom</h2>
            <p className="mt-3 text-cinza">
              {SITE.endereco.rua} · {SITE.endereco.bairro} · {SITE.endereco.cidade} · {SITE.endereco.uf}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={SITE.mapsUrl} target="_blank" rel="noopener" className="btn-contorno">
              Como chegar
            </a>
            <Link href="/contato" className="btn-preto">
              Contato <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
