import Link from "next/link";
import { Foto } from "@/components/Foto";
import { BotaoOrcamento } from "@/components/orcamento/Orcamento";
import { CabecalhoPagina, JsonLd, migalhasJsonLd, Prosa, TituloSecao } from "@/components/ui";
import { VisiteLoja } from "@/components/VisiteLoja";
import { DIFERENCIAIS } from "@/lib/conteudo";
import { getConfig, getFotosSite, pendente } from "@/lib/data";
import { markdownParaHtml } from "@/lib/markdown";
import { meta } from "@/lib/seo";
import { absUrl, SITE, VITRINES } from "@/lib/site";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Sobre nós: loja de cortinas, persianas e móveis em Foz do Iguaçu",
  descricao:
    "Conheça a Empório das Cortinas e Móveis: loja de cortinas, persianas, móveis e decoração em Foz do Iguaçu, com ateliê próprio, equipe de instalação própria e showroom.",
  caminho: "/sobre",
});

export default async function Sobre() {
  const [config, fotos] = await Promise.all([getConfig(), getFotosSite()]);
  const ano = !pendente(config.ano_fundacao) && /^\d{4}$/.test(config.ano_fundacao) ? Number(config.ano_fundacao) : null;

  return (
    <>
      <CabecalhoPagina
        sobretitulo="Sobre nós"
        titulo={
          <>
            Loja de cortinas, persianas e móveis em <em className="italic">Foz do Iguaçu</em>
          </>
        }
        texto={
          ano
            ? `Desde ${ano}, cuidando de casas e empresas de Foz do Iguaçu e região.`
            : "Cortinas, persianas, móveis e decoração, com ateliê e equipe de instalação próprios."
        }
      />

      {/* Texto institucional: pensado para quem busca "loja de cortinas em Foz do Iguaçu" */}
      <section className="secao">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <TituloSecao sobretitulo="Quem somos" titulo="Do tecido à instalação, feito por nós" />
            <div className="prosa mt-8">
              <p>
                A {SITE.nomeCompleto} é uma loja de cortinas, persianas, móveis e decoração em {SITE.endereco.cidade} ({SITE.endereco.uf}).
                {ano ? ` Estamos no mercado desde ${ano}.` : ` [[PREENCHER: ano de fundação]]`}
              </p>
              <p>
                Trabalhamos com{" "}
                <Link href={VITRINES.cortinas.rota}>cortinas sob medida</Link>, <Link href={VITRINES.persianas.rota}>persianas</Link>,{" "}
                <Link href={VITRINES.moveis.rota}>móveis à pronta entrega</Link>, <Link href={VITRINES.sob_medida.rota}>móveis sob medida</Link> e{" "}
                <Link href={VITRINES.decoracao.rota}>decoração</Link>, além de <Link href="/servicos">lavagem, higienização, manutenção e instalação</Link>.
              </p>
              <p>
                O nosso diferencial é a estrutura própria: as cortinas são confeccionadas no nosso ateliê e a instalação é feita pela
                nossa equipe, uniformizada e treinada. <Link href="/como-trabalhamos">Veja como trabalhamos</Link>.
              </p>
            </div>
            <Prosa html={markdownParaHtml(config.sobre_resumo)} className="mt-6" />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <Foto src={fotos["loja-showroom"]?.url} alt={fotos["loja-showroom"]?.alt || "Showroom da loja em Foz do Iguaçu"} pendente="Showroom por dentro" className="col-span-2 aspect-[16/10]" />
            <Foto src={fotos.atelie?.url} alt={fotos.atelie?.alt || "Ateliê próprio"} pendente="Ateliê" className="aspect-square" />
            <Foto src={fotos.instaladores?.url} alt={fotos.instaladores?.alt || "Equipe de instalação"} pendente="Equipe de instalação" className="aspect-square" />
          </div>
        </div>
      </section>

      <section className="secao bg-preto text-branco">
        <div className="container-site">
          <TituloSecao claro sobretitulo="Diferenciais" titulo="Estrutura e equipe próprias" />
          <div className="mt-14 grid gap-px bg-branco/10 sm:grid-cols-2 lg:grid-cols-4">
            {DIFERENCIAIS.map((d) => (
              <div key={d.titulo} className="bg-preto p-8 md:p-10">
                <span className="filete mb-6" />
                <h3 className="text-2xl md:text-3xl">{d.titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-branco/60">{d.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="secao">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <TituloSecao sobretitulo="Nossa história" titulo={ano ? `Desde ${ano}` : "Nossa história"} />
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Prosa html={markdownParaHtml(config.historia)} />
            <BotaoOrcamento className="btn-contorno mt-10">Fale com a gente</BotaoOrcamento>
          </div>
        </div>
      </section>

      <VisiteLoja config={config} foto={fotos["loja-fachada"]} />

      <JsonLd
        dados={[
          migalhasJsonLd([
            { nome: "Início", href: "/" },
            { nome: "Sobre nós", href: "/sobre" },
          ]),
          { "@context": "https://schema.org", "@type": "AboutPage", url: absUrl("/sobre"), about: { "@id": absUrl("/#loja") } },
        ]}
      />
    </>
  );
}
