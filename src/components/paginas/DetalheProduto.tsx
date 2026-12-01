import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Galeria, GradeAmbientes } from "@/components/Galeria";
import { CardsOpcoes, GuiaTecidos, SecaoAcionamentos } from "@/components/paginas/ListaSobMedida";
import { ProdutoCard, SeloDisponibilidade } from "@/components/ProdutoCard";
import { JsonLd, Migalhas, migalhasJsonLd, Prosa, TituloSecao } from "@/components/ui";
import { getProduto, getProdutos } from "@/lib/data";
import { markdownParaHtml } from "@/lib/markdown";
import { meta } from "@/lib/seo";
import { absUrl, SITE, TIPOS, whatsappLink, type Tipo } from "@/lib/site";
import { cortar } from "@/lib/utils";

export async function metaProduto(tipo: Tipo, slug: string): Promise<Metadata> {
  const p = await getProduto(tipo, slug);
  if (!p) return { title: "Produto não encontrado", robots: { index: false } };
  const sufixo = tipo === "cortina" || tipo === "persiana" ? " sob medida em Foz do Iguaçu" : " em Foz do Iguaçu";
  return meta({
    titulo: p.seo_titulo || `${p.nome}${sufixo}`,
    descricao: p.seo_descricao || cortar(p.resumo || p.descricao || TIPOS[tipo].descricao, 158),
    caminho: `${TIPOS[tipo].rota}/${p.slug}`,
    imagem: p.imagens?.[0]?.url,
  });
}

export async function DetalheProduto({ tipo, slug }: { tipo: Tipo; slug: string }) {
  const produto = await getProduto(tipo, slug);
  if (!produto) notFound();

  const info = TIPOS[tipo];
  const sobMedida = tipo === "cortina" || tipo === "persiana";
  const imagens = produto.imagens ?? [];
  const principais = imagens.filter((i) => !i.ambientada);
  const ambientes = imagens.filter((i) => i.ambientada);
  const opcoes = produto.opcoes ?? [];
  const tecidos = opcoes.filter((o) => o.grupo === "tecido");
  const pregas = opcoes.filter((o) => o.grupo === "prega");
  const materiais = opcoes.filter((o) => o.grupo === "material");
  const acabamentos = opcoes.filter((o) => o.grupo === "acabamento");
  const cores = opcoes.filter((o) => o.grupo === "cor");
  const acionamentos = opcoes.filter((o) => o.grupo === "acionamento");

  const relacionados = (await getProdutos(tipo))
    .filter((p) => p.id !== produto.id && (!produto.categoria_id || sobMedida || p.categoria_id === produto.categoria_id))
    .slice(0, 4);

  const migalhas = [
    { nome: "Home", href: "/" },
    { nome: info.plural, href: info.rota },
    { nome: produto.nome, href: `${info.rota}/${produto.slug}` },
  ];

  const msgWhats = [
    `Olá! Tenho interesse em: ${produto.nome}${produto.codigo ? ` (cód. ${produto.codigo})` : ""}.`,
    absUrl(`${info.rota}/${produto.slug}`),
  ].join("\n");

  return (
    <>
      <section className="pt-28 md:pt-32">
        <div className="container-site">
          <Migalhas itens={migalhas} />
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Galeria imagens={principais.length ? principais : imagens} nome={produto.nome} />
            </div>
            <div className="lg:col-span-5 lg:pt-4">
              <div className="lg:sticky lg:top-28">
                <div className="flex flex-wrap items-center gap-3">
                  {!sobMedida && <SeloDisponibilidade disp={produto.disponibilidade} />}
                  {produto.categoria?.nome && <p className="sobretitulo">{produto.categoria.nome}</p>}
                </div>
                <h1 className="mt-4 text-5xl md:text-6xl">{produto.nome}</h1>
                {produto.resumo && <p className="mt-5 text-lg leading-relaxed text-cinza">{produto.resumo}</p>}
                {produto.codigo && <p className="mt-4 text-xs uppercase tracking-[0.2em] text-nevoa">Código {produto.codigo}</p>}

                {produto.caracteristicas?.length > 0 && (
                  <ul className="mt-8 space-y-3 border-t border-linha pt-8">
                    {produto.caracteristicas.map((c) => (
                      <li key={c} className="flex gap-3 text-[15px]">
                        <Check className="mt-0.5 size-4 shrink-0 text-dourado" /> {c}
                      </li>
                    ))}
                  </ul>
                )}

                {produto.medidas && (
                  <div className="mt-8 border-t border-linha pt-6">
                    <p className="sobretitulo">Medidas</p>
                    <p className="mt-2 whitespace-pre-line text-[15px]">{produto.medidas}</p>
                  </div>
                )}

                <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <a href="#orcamento" className="btn-preto">
                    Solicitar orçamento
                  </a>
                  <a href={whatsappLink(msgWhats)} target="_blank" rel="noopener" className="btn-contorno">
                    Consultar no WhatsApp
                  </a>
                </div>
                {!sobMedida && produto.disponibilidade === "showroom" && (
                  <p className="mt-4 text-sm text-cinza">Peça disponível no showroom. Consulte a disponibilidade antes de visitar.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {(produto.descricao || produto.personalizacao) && (
        <section className="py-20 md:py-28">
          <div className="container-site grid gap-14 lg:grid-cols-12">
            {produto.descricao && (
              <div className="lg:col-span-7">
                <p className="sobretitulo">Sobre o {sobMedida ? "modelo" : "produto"}</p>
                <Prosa html={markdownParaHtml(produto.descricao)} className="mt-6" />
              </div>
            )}
            {produto.personalizacao && (
              <aside className="h-fit bg-gelo p-8 md:p-10 lg:col-span-5">
                <span className="filete" />
                <h2 className="mt-6 text-3xl">Personalização e medidas especiais</h2>
                <p className="mt-4 whitespace-pre-line leading-relaxed text-cinza">{produto.personalizacao}</p>
                <a href="#orcamento" className="link-sublinhado mt-8">
                  Quero personalizar <ArrowRight className="size-3.5" />
                </a>
              </aside>
            )}
          </div>
        </section>
      )}

      {sobMedida && tecidos.length > 0 && <GuiaTecidos opcoes={tecidos} />}

      {pregas.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container-site">
            <TituloSecao sobretitulo="Acabamento" titulo={pregas.length > 1 ? "Pregas disponíveis" : "Prega"} />
            <CardsOpcoes opcoes={pregas} />
          </div>
        </section>
      )}

      {materiais.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container-site">
            <TituloSecao sobretitulo="Lâminas" titulo="Materiais" />
            <CardsOpcoes opcoes={materiais} />
          </div>
        </section>
      )}

      {acabamentos.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container-site">
            <TituloSecao sobretitulo="Detalhes" titulo="Acabamentos" />
            <CardsOpcoes opcoes={acabamentos} />
          </div>
        </section>
      )}

      {cores.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container-site">
            <TituloSecao sobretitulo="Cores" titulo="Cores disponíveis" />
            <CardsOpcoes opcoes={cores} />
          </div>
        </section>
      )}

      {acionamentos.length > 0 && <SecaoAcionamentos opcoes={acionamentos} />}

      {ambientes.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container-site">
            <TituloSecao
              sobretitulo="Ambientes"
              titulo="Instalados em projetos reais"
              texto={ambientes.some((a) => a.tecido) ? "Toque na foto para ver o tecido usado." : undefined}
            />
            <div className="mt-12">
              <GradeAmbientes imagens={ambientes} nome={produto.nome} />
            </div>
          </div>
        </section>
      )}

      <BlocoOrcamento
        titulo={`Orçamento de ${produto.nome}`}
        categoria={tipo}
        modelo={produto.nome}
        origem={`produto-${tipo}`}
      />

      {relacionados.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container-site">
            <div className="flex items-end justify-between gap-6">
              <h2 className="text-4xl">{sobMedida ? "Outros modelos" : "Você também pode gostar"}</h2>
              <Link href={info.rota} className="link-sublinhado shrink-0">
                Ver todos
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {relacionados.map((p) => (
                <ProdutoCard key={p.id} produto={p} mostrarSelo={!sobMedida} />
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
            "@type": "Product",
            name: produto.nome,
            description: cortar(produto.resumo || produto.descricao, 300) || undefined,
            sku: produto.codigo || undefined,
            image: imagens.map((i) => i.url),
            category: produto.categoria?.nome || info.plural,
            brand: { "@type": "Brand", name: SITE.nome },
            url: absUrl(`${info.rota}/${produto.slug}`),
          },
        ]}
      />
    </>
  );
}
