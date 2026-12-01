import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Foto } from "@/components/Foto";
import { BotaoWhatsApp } from "@/components/orcamento/Orcamento";
import { CabecalhoPagina, JsonLd, TituloSecao, Vazio } from "@/components/ui";
import { getFotosSite, getServicos } from "@/lib/data";
import { meta } from "@/lib/seo";
import { absUrl, SITE } from "@/lib/site";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Lavagem, higienização, manutenção e instalação de cortinas e persianas",
  descricao:
    "Lavagem e higienização de cortinas, manutenção de cortinas e persianas e instalação em Foz do Iguaçu, com equipe própria.",
  caminho: "/servicos",
});

export default async function Servicos() {
  const [servicos, fotos] = await Promise.all([getServicos(), getFotosSite()]);
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Serviços"
        titulo="Cuidado completo com cortinas e persianas"
        texto="Lavagem, higienização, manutenção e instalação, feitas pela nossa equipe própria em Foz do Iguaçu e região."
      />

      <section className="secao">
        <div className="container-site">
          {servicos.length ? (
            <div className="divide-y divide-linha border-y border-linha">
              {servicos.map((s, i) => (
                <article key={s.id} id={s.slug} className="grid scroll-mt-24 items-center gap-8 py-12 md:grid-cols-12 md:gap-12">
                  <Foto
                    src={s.foto}
                    alt={s.nome}
                    pendente={`Foto do serviço: ${s.nome}`}
                    sizes="(min-width: 768px) 40vw, 100vw"
                    className={`aspect-[4/3] md:col-span-5 ${i % 2 ? "md:order-2 md:col-start-8" : ""}`}
                  />
                  <div className={`md:col-span-6 ${i % 2 ? "md:order-1" : "md:col-start-7"}`}>
                    <p className="sobretitulo">{String(i + 1).padStart(2, "0")}</p>
                    <h2 className="mt-3 text-4xl md:text-5xl">{s.nome}</h2>
                    {s.descricao_curta && <p className="mt-4 text-lg text-preto">{s.descricao_curta}</p>}
                    {s.descricao && <p className="mt-4 leading-relaxed text-cinza">{s.descricao}</p>}
                    <div className="mt-8 flex flex-wrap items-center gap-6">
                      <BotaoWhatsApp
                        mensagem={`Olá! Gostaria de agendar o serviço de ${s.nome.toLowerCase()}.`}
                        origem={`servico-${s.slug}`}
                        className="btn-preto"
                      >
                        Agendar pelo WhatsApp
                      </BotaoWhatsApp>
                      <Link href={`/servicos/${s.slug}`} className="link-sublinhado">
                        Saiba mais
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <Vazio titulo="Serviços em cadastro" />
          )}
        </div>
      </section>

      <section className="secao bg-gelo">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <Foto
            src={fotos.instaladores?.url}
            alt={fotos.instaladores?.alt || "Equipe de instalação uniformizada"}
            pendente="Equipe de instalação uniformizada"
            className="aspect-[4/3]"
          />
          <div>
            <TituloSecao
              sobretitulo="Equipe própria"
              titulo="Quem instala é quem conhece o produto"
              texto="Nossos instaladores são da casa, uniformizados e treinados. Cuidam do seu ambiente e conferem cada detalhe antes de ir embora."
            />
            <Link href="/garantias" className="mt-8 inline-flex items-center gap-3 text-sm">
              <ShieldCheck className="size-5 text-dourado" strokeWidth={1.25} />
              <span className="link-sublinhado">Veja a garantia</span>
            </Link>
          </div>
        </div>
      </section>

      <BlocoOrcamento titulo="Solicite um serviço" produto="servico" />
      <JsonLd
        dados={servicos.map((s) => ({
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.nome,
          description: s.descricao_curta ?? undefined,
          url: absUrl(`/servicos/${s.slug}`),
          provider: { "@id": absUrl("/#loja") },
          areaServed: SITE.endereco.cidade,
        }))}
      />
    </>
  );
}
