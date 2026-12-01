import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { BlocoAcionamento, CabecalhoVitrine, EntendaTecidos, GradeModelos } from "@/components/catalogo";
import { Galeria } from "@/components/Galeria";
import { BotaoOrcamento, BotaoWhatsApp } from "@/components/orcamento/Orcamento";
import { JsonLd, Migalhas, migalhasJsonLd, Prosa, TituloSecao, Vazio } from "@/components/ui";
import { getAcionamentos, getFotosSite, getModelo, getModelos, getTecidos } from "@/lib/data";
import { markdownParaHtml } from "@/lib/markdown";
import { meta, produtoJsonLd } from "@/lib/seo";
import { VITRINES } from "@/lib/site";
import { cortar } from "@/lib/utils";

type Cat = "cortinas" | "persianas";

const TEXTO: Record<Cat, { titulo: string; texto: string }> = {
  cortinas: {
    titulo: "Cortinas sob medida",
    texto: "Confeccionadas no nosso ateliê em Foz do Iguaçu, com tecidos decorativos, tela solar e blackout e instalação pela nossa equipe.",
  },
  persianas: {
    titulo: "Persianas sob medida",
    texto: "Controle de luz e privacidade com acabamento limpo, acionamento manual ou motorizado e instalação pela nossa equipe.",
  },
};

/** Listagem de cortinas ou persianas (o mesmo componente para as duas). */
export async function ListaModelos({ categoria }: { categoria: Cat }) {
  const v = VITRINES[categoria];
  const [modelos, tecidos, acionamentos, fotos] = await Promise.all([
    getModelos(categoria),
    getTecidos(),
    getAcionamentos(),
    getFotosSite(),
  ]);
  const migalhas = [
    { nome: "Início", href: "/" },
    { nome: "Produtos", href: "/produtos" },
    { nome: v.nome, href: v.rota },
  ];

  return (
    <>
      <CabecalhoVitrine
        migalhas={migalhas}
        sobretitulo="Foz do Iguaçu"
        titulo={TEXTO[categoria].titulo}
        texto={TEXTO[categoria].texto}
        foto={fotos[`${categoria}-banner`]}
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <BotaoOrcamento produto={v.produto} className="btn-branco" />
          <BotaoWhatsApp mensagem={`Olá! Gostaria de saber mais sobre ${v.nome.toLowerCase()}.`} origem={`lista-${categoria}`} className="btn-contorno-claro" />
        </div>
      </CabecalhoVitrine>

      <section className="secao">
        <div className="container-site">
          <TituloSecao sobretitulo="Modelos" titulo={`Escolha o modelo de ${v.nome.toLowerCase()}`} className="mb-14" />
          {modelos.length ? (
            <GradeModelos modelos={modelos} />
          ) : (
            <Vazio titulo="Modelos em cadastro" texto="Estamos cadastrando os modelos. Fale com a gente para ver as opções no showroom.">
              <BotaoOrcamento produto={v.produto} />
            </Vazio>
          )}
        </div>
      </section>

      {tecidos.length > 0 && (
        <section className="secao bg-gelo">
          <div className="container-site">
            <TituloSecao
              sobretitulo="Entenda os tecidos"
              titulo="Decorativo, tela solar ou blackout?"
              texto="Cada tecido resolve uma necessidade diferente. Veja qual combina com o seu ambiente. Na dúvida, a gente ajuda na visita técnica."
              className="mb-14"
            />
            <EntendaTecidos tecidos={tecidos} />
          </div>
        </section>
      )}

      {acionamentos.length > 0 && (
        <section className="secao">
          <div className="container-site">
            <TituloSecao sobretitulo="Acionamento" titulo="Manual ou motorizado" className="mb-14" />
            <BlocoAcionamento acionamentos={acionamentos} />
          </div>
        </section>
      )}

      <BlocoOrcamento produto={v.produto} />
      <JsonLd dados={migalhasJsonLd(migalhas)} />
    </>
  );
}

export async function metaModelo(categoria: Cat, slug: string): Promise<Metadata> {
  const m = await getModelo(categoria, slug);
  if (!m) return { title: "Modelo não encontrado", robots: { index: false } };
  return meta({
    titulo: m.seo_title || `${m.nome} sob medida em Foz do Iguaçu`,
    descricao: m.seo_description || cortar(m.descricao_curta || m.descricao, 158),
    caminho: `${VITRINES[categoria].rota}/${m.slug}`,
    imagem: m.capa?.url,
  });
}

/** Página do modelo: galeria, tecidos, acionamentos, acabamentos e CTA pré-preenchido. */
export async function PaginaModelo({ categoria, slug }: { categoria: Cat; slug: string }) {
  const m = await getModelo(categoria, slug);
  if (!m) notFound();
  const v = VITRINES[categoria];
  const migalhas = [
    { nome: "Início", href: "/" },
    { nome: v.nome, href: v.rota },
    { nome: m.nome, href: `${v.rota}/${m.slug}` },
  ];
  const tecidos = m.tecidos ?? [];
  const acionamentos = m.acionamentos ?? [];
  const obsTecido = Object.fromEntries(tecidos.map((t) => [t.id, t.observacao]));
  const obsAcion = Object.fromEntries(acionamentos.map((a) => [a.id, a.observacao]));

  return (
    <>
      <section className="pb-16 pt-28 md:pb-24 md:pt-36">
        <div className="container-site">
          <Migalhas itens={migalhas} />
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Galeria fotos={m.fotos} nome={m.nome} />
            </div>
            <div className="lg:col-span-5 lg:pt-12">
              <p className="sobretitulo">{v.nome} sob medida</p>
              <h1 className="mt-4 text-5xl md:text-6xl">{m.nome}</h1>
              {m.descricao_curta && <p className="mt-6 text-lg leading-relaxed text-cinza">{m.descricao_curta}</p>}
              <div className="mt-10 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <BotaoOrcamento produto={v.produto} modelo={m.nome}>
                  Solicitar orçamento deste modelo
                </BotaoOrcamento>
                <BotaoWhatsApp mensagem={`Olá! Gostaria de saber mais sobre o modelo ${m.nome}.`} origem={`modelo-${m.slug}`} />
              </div>
              {(tecidos.length > 0 || acionamentos.length > 0) && (
                <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-linha pt-8 text-sm">
                  {tecidos.length > 0 && (
                    <div>
                      <dt className="rotulo">Tecidos</dt>
                      <dd>{tecidos.map((t) => t.nome).join(", ")}</dd>
                    </div>
                  )}
                  {acionamentos.length > 0 && (
                    <div>
                      <dt className="rotulo">Acionamento</dt>
                      <dd>{acionamentos.map((a) => a.nome).join(", ")}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </div>
        </div>
      </section>

      {m.descricao && (
        <section className="pb-20">
          <div className="container-site grid gap-10 lg:grid-cols-12">
            <h2 className="text-3xl md:text-4xl lg:col-span-4">Sobre o modelo</h2>
            <Prosa html={markdownParaHtml(m.descricao)} className="lg:col-span-7 lg:col-start-6" />
          </div>
        </section>
      )}

      {tecidos.length > 0 && (
        <section className="secao bg-gelo">
          <div className="container-site">
            <TituloSecao sobretitulo="Tecidos disponíveis" titulo={`Tecidos para ${m.nome}`} className="mb-14" />
            <EntendaTecidos tecidos={tecidos} observacoes={obsTecido} />
          </div>
        </section>
      )}

      {acionamentos.length > 0 && (
        <section className="secao">
          <div className="container-site">
            <TituloSecao sobretitulo="Acionamentos disponíveis" titulo="Como abrir e fechar" className="mb-14" />
            <BlocoAcionamento acionamentos={acionamentos} observacoes={obsAcion} />
          </div>
        </section>
      )}

      {m.acabamentos?.trim() && (
        <section className="pb-20">
          <div className="container-site grid gap-10 border-t border-linha pt-16 lg:grid-cols-12">
            <h2 className="text-3xl md:text-4xl lg:col-span-4">Acabamentos</h2>
            <Prosa html={markdownParaHtml(m.acabamentos)} className="lg:col-span-7 lg:col-start-6" />
          </div>
        </section>
      )}

      <BlocoOrcamento titulo={`Orçamento: ${m.nome}`} produto={v.produto} modelo={m.nome} />
      <JsonLd
        dados={[
          migalhasJsonLd(migalhas),
          produtoJsonLd({
            nome: m.nome,
            descricao: m.descricao_curta || m.descricao,
            caminho: `${v.rota}/${m.slug}`,
            imagens: m.fotos.map((f) => f.url),
            categoria: v.nome,
          }),
        ]}
      />
    </>
  );
}
