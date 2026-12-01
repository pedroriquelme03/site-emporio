import Link from "next/link";
import { notFound } from "next/navigation";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Foto } from "@/components/Foto";
import { JsonLd, Migalhas, migalhasJsonLd, Prosa } from "@/components/ui";
import { getServico, getServicos } from "@/lib/data";
import { markdownParaHtml } from "@/lib/markdown";
import { meta } from "@/lib/seo";
import { absUrl, SITE, whatsappLink } from "@/lib/site";
import { cortar } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  const s = await getServico((await params).slug);
  if (!s) return { title: "Serviço não encontrado", robots: { index: false } };
  return meta({
    titulo: s.seo_titulo || `${s.nome} em Foz do Iguaçu`,
    descricao: s.seo_descricao || cortar(`${s.resumo ?? ""} ${s.descricao ?? ""}`, 158),
    caminho: `/servicos/${s.slug}`,
    imagem: s.imagem_url,
  });
}

export default async function Servico({ params }: Props) {
  const { slug } = await params;
  const [s, todos] = await Promise.all([getServico(slug), getServicos()]);
  if (!s) notFound();
  const migalhas = [
    { nome: "Home", href: "/" },
    { nome: "Serviços", href: "/servicos" },
    { nome: s.nome, href: `/servicos/${s.slug}` },
  ];

  return (
    <>
      <section className="pt-28 md:pt-32">
        <div className="container-site">
          <Migalhas itens={migalhas} />
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="text-5xl md:text-6xl">{s.nome}</h1>
              {s.resumo && <p className="mt-6 text-xl leading-relaxed text-cinza">{s.resumo}</p>}
              {s.descricao && <Prosa html={markdownParaHtml(s.descricao)} className="mt-10" />}
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <a href="#orcamento" className="btn-preto">
                  Solicitar este serviço
                </a>
                <a href={whatsappLink(`Olá! Gostaria de informações sobre ${s.nome.toLowerCase()}.`)} target="_blank" rel="noopener" className="btn-contorno">
                  WhatsApp
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <Foto src={s.imagem_url} alt={s.nome} rotulo={s.nome} priority className="aspect-[4/5]" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-site">
          <p className="sobretitulo">Outros serviços</p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {todos
              .filter((x) => x.id !== s.id)
              .map((x) => (
                <li key={x.id}>
                  <Link href={`/servicos/${x.slug}`} className="block border border-linha px-5 py-3 text-sm transition-colors hover:border-preto">
                    {x.nome}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <BlocoOrcamento titulo={`Solicite: ${s.nome}`} categoria="servico" modelo={s.nome} origem="servico" />

      <JsonLd
        dados={[
          migalhasJsonLd(migalhas),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.nome,
            description: s.resumo,
            url: absUrl(`/servicos/${s.slug}`),
            areaServed: SITE.endereco.cidade,
            provider: { "@id": absUrl("/#loja") },
          },
        ]}
      />
    </>
  );
}
