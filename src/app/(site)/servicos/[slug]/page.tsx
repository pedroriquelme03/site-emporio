import { notFound } from "next/navigation";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Foto } from "@/components/Foto";
import { BotaoWhatsApp } from "@/components/orcamento/Orcamento";
import { JsonLd, Migalhas, migalhasJsonLd, Prosa } from "@/components/ui";
import { getServico, getServicos } from "@/lib/data";
import { markdownParaHtml } from "@/lib/markdown";
import { meta } from "@/lib/seo";
import { absUrl } from "@/lib/site";
import { cortar } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getServicos()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const s = await getServico((await params).slug);
  if (!s) return { title: "Serviço não encontrado", robots: { index: false } };
  return meta({
    titulo: s.seo_title || `${s.nome} em Foz do Iguaçu`,
    descricao: s.seo_description || cortar(s.descricao_curta || s.descricao, 158),
    caminho: `/servicos/${s.slug}`,
    imagem: s.foto,
  });
}

export default async function Servico({ params }: Props) {
  const s = await getServico((await params).slug);
  if (!s) notFound();
  const migalhas = [
    { nome: "Início", href: "/" },
    { nome: "Serviços", href: "/servicos" },
    { nome: s.nome, href: `/servicos/${s.slug}` },
  ];
  return (
    <>
      <section className="pb-20 pt-28 md:pt-36">
        <div className="container-site">
          <Migalhas itens={migalhas} />
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="sobretitulo">Serviço</p>
              <h1 className="mt-4 text-5xl md:text-6xl">{s.nome}</h1>
              {s.descricao_curta && <p className="mt-6 text-lg text-cinza">{s.descricao_curta}</p>}
              {s.descricao && <Prosa html={markdownParaHtml(s.descricao)} className="mt-8" />}
              <BotaoWhatsApp
                mensagem={`Olá! Gostaria de agendar o serviço de ${s.nome.toLowerCase()}.`}
                origem={`servico-${s.slug}`}
                className="btn-preto mt-10"
              >
                Agendar pelo WhatsApp
              </BotaoWhatsApp>
            </div>
            <Foto src={s.foto} alt={s.nome} pendente={`Foto do serviço: ${s.nome}`} priority className="aspect-[4/5] lg:col-span-5 lg:col-start-8" />
          </div>
        </div>
      </section>
      <BlocoOrcamento titulo={`Solicite: ${s.nome}`} produto="servico" modelo={s.nome} />
      <JsonLd
        dados={[
          migalhasJsonLd(migalhas),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.nome,
            description: s.descricao_curta ?? undefined,
            url: absUrl(`/servicos/${s.slug}`),
            provider: { "@id": absUrl("/#loja") },
          },
        ]}
      />
    </>
  );
}
