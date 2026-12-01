import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { CabecalhoVitrine, GradePecas } from "@/components/catalogo";
import { Galeria } from "@/components/Galeria";
import { BotaoOrcamento, BotaoWhatsApp } from "@/components/orcamento/Orcamento";
import { JsonLd, Migalhas, migalhasJsonLd, Prosa, TituloSecao, Vazio } from "@/components/ui";
import { categoriaDaPecaIndisponivel, ehSobMedida, getFotosSite, getPeca, getPecas } from "@/lib/data";
import { markdownParaHtml } from "@/lib/markdown";
import { meta, produtoJsonLd } from "@/lib/seo";
import { rotaPeca, VITRINES } from "@/lib/site";
import type { Peca } from "@/lib/types";
import { cortar } from "@/lib/utils";
import { AvisoVendido } from "./AvisoVendido";
import { VitrinePecas } from "./VitrinePecas";

const TEXTO = {
  moveis: {
    titulo: "Móveis no showroom",
    texto: "Peças à pronta entrega na nossa loja em Foz do Iguaçu. Venha ver de perto, sentir o tecido e levar para casa.",
  },
  decoracao: {
    titulo: "Decoração",
    texto: "Vasos, luminárias e objetos escolhidos pela nossa equipe para completar o seu ambiente.",
  },
};

/** Catálogo de showroom (móveis ou decoração): grid com foto, nome e dimensões, filtro por grupo. */
export async function ListaPecas({ vitrine }: { vitrine: "moveis" | "decoracao" }) {
  const v = VITRINES[vitrine];
  const [pecas, fotos] = await Promise.all([getPecas(vitrine), getFotosSite()]);
  const migalhas = [
    { nome: "Início", href: "/" },
    { nome: "Produtos", href: "/produtos" },
    { nome: v.nome, href: v.rota },
  ];
  return (
    <>
      <CabecalhoVitrine
        migalhas={migalhas}
        sobretitulo="Pronta entrega"
        titulo={TEXTO[vitrine].titulo}
        texto={TEXTO[vitrine].texto}
        foto={fotos[`${vitrine}-banner`]}
      />
      <section className="pb-24 pt-10 md:pt-14">
        <div className="container-site">
          <AvisoVendido />
          {pecas.length ? (
            <VitrinePecas pecas={pecas} />
          ) : (
            <Vazio titulo="Vitrine em atualização" texto="Estamos fotografando as peças. Fale com a gente para saber o que está no showroom.">
              <BotaoWhatsApp mensagem={`Olá! Gostaria de saber o que vocês têm de ${v.nome.toLowerCase()} no showroom.`} origem={`lista-${vitrine}`} className="btn-preto" />
            </Vazio>
          )}
        </div>
      </section>
      {vitrine === "moveis" && <ChamadaSobMedida />}
      <BlocoOrcamento produto={v.produto} />
      <JsonLd dados={migalhasJsonLd(migalhas)} />
    </>
  );
}

function ChamadaSobMedida() {
  return (
    <section className="bg-gelo py-20 md:py-24">
      <div className="container-site grid items-end gap-8 md:grid-cols-2">
        <div>
          <p className="sobretitulo">Sob medida</p>
          <h2 className="mt-3 text-4xl md:text-5xl">Não achou o tamanho certo?</h2>
          <p className="mt-4 max-w-md leading-relaxed text-cinza">Fabricamos em tamanho especial e personalizado, com o tecido e o acabamento do seu projeto.</p>
        </div>
        <div className="md:text-right">
          <a href={VITRINES.sob_medida.rota} className="btn-contorno">
            Ver modelos sob medida
          </a>
        </div>
      </div>
    </section>
  );
}

/** Sob medida: seleção curada por tipo (Poltronas, Sofás...). Nunca mostra o fornecedor. */
export async function ListaSobMedida() {
  const v = VITRINES.sob_medida;
  const [pecas, fotos] = await Promise.all([getPecas("sob_medida"), getFotosSite()]);
  const grupos = new Map<string, Peca[]>();
  for (const p of pecas) {
    const g = p.grupo || "Outros";
    if (!grupos.has(g)) grupos.set(g, []);
    grupos.get(g)!.push(p);
  }
  const migalhas = [
    { nome: "Início", href: "/" },
    { nome: "Produtos", href: "/produtos" },
    { nome: v.nome, href: v.rota },
  ];
  return (
    <>
      <CabecalhoVitrine
        migalhas={migalhas}
        sobretitulo="Sob medida"
        titulo="Fabricamos em tamanho especial e personalizado"
        texto="Uma seleção de modelos escolhidos pela nossa equipe. Você define medidas, tecido e acabamento, e a gente produz para o seu espaço."
        foto={fotos["sob-medida-banner"]}
      >
        <div className="mt-10">
          <BotaoOrcamento produto="movel" modelo="Móvel sob medida" className="btn-branco" />
        </div>
      </CabecalhoVitrine>
      <AvisoVendido className="container-site mt-10" />
      {grupos.size ? (
        [...grupos].map(([grupo, lista], i) => (
          <section key={grupo} className={i % 2 ? "bg-gelo py-20" : "py-20"} id={`grupo-${grupo.toLowerCase().replace(/\s+/g, "-")}`}>
            <div className="container-site">
              <TituloSecao sobretitulo="Sob medida" titulo={grupo} className="mb-12" />
              <GradePecas pecas={lista} />
            </div>
          </section>
        ))
      ) : (
        <section className="py-20">
          <div className="container-site">
            <Vazio titulo="Seleção em montagem" texto="Estamos escolhendo os modelos. Conte o que você precisa que a gente mostra as opções.">
              <BotaoOrcamento produto="movel" modelo="Móvel sob medida" />
            </Vazio>
          </div>
        </section>
      )}
      <BlocoOrcamento titulo="Seu móvel do tamanho certo" produto="movel" modelo="Móvel sob medida" />
      <JsonLd dados={migalhasJsonLd(migalhas)} />
    </>
  );
}

const vitrineDa = (p: Peca) => (ehSobMedida(p) ? VITRINES.sob_medida : p.categoria_slug === "decoracao" ? VITRINES.decoracao : VITRINES.moveis);

export async function metaPeca(slug: string): Promise<Metadata> {
  const p = await getPeca(slug);
  if (!p) return { title: "Peça não encontrada", robots: { index: false } };
  return meta({
    titulo: p.seo_title || `${p.nome} | ${vitrineDa(p).nome} em Foz do Iguaçu`,
    descricao: p.seo_description || cortar(p.descricao || `${p.nome}${p.dimensoes ? `, ${p.dimensoes}` : ""}. Veja no nosso showroom em Foz do Iguaçu.`, 158),
    caminho: rotaPeca(p.slug),
    imagem: p.capa?.url,
  });
}

/** Página da peça: galeria, descrição, dimensões e CTA com o nome da peça. Vendida → volta para a categoria. */
export async function PaginaPeca({ slug }: { slug: string }) {
  const p = await getPeca(slug);
  if (!p) {
    const cat = await categoriaDaPecaIndisponivel(slug);
    if (cat) {
      const destino = cat === "sob_medida" ? VITRINES.sob_medida : cat === "decoracao" ? VITRINES.decoracao : VITRINES.moveis;
      permanentRedirect(`${destino.rota}?vendido=1`);
    }
    notFound();
  }
  const v = vitrineDa(p);
  const sobMedida = ehSobMedida(p);
  const produto = p.categoria_slug === "decoracao" ? "decoracao" : "movel";
  const migalhas = [
    { nome: "Início", href: "/" },
    { nome: v.nome, href: v.rota },
    { nome: p.nome, href: rotaPeca(p.slug) },
  ];

  return (
    <>
      <section className="pb-20 pt-28 md:pt-36">
        <div className="container-site">
          <Migalhas itens={migalhas} />
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Galeria fotos={p.fotos} nome={p.nome} />
            </div>
            <div className="lg:col-span-5 lg:pt-6">
              <p className="sobretitulo">{sobMedida ? "Sob medida" : "Pronta entrega no showroom"}</p>
              <h1 className="mt-4 text-5xl md:text-6xl">{p.nome}</h1>
              {p.dimensoes && (
                <dl className="mt-8 border-y border-linha py-5">
                  <dt className="rotulo">Dimensões</dt>
                  <dd className="text-lg">{p.dimensoes}</dd>
                </dl>
              )}
              {sobMedida && <p className="mt-6 text-lg text-preto">Fabricamos em tamanho especial e personalizado.</p>}
              {p.descricao && <Prosa html={markdownParaHtml(p.descricao)} className="mt-6 text-[16px]" />}
              <div className="mt-10 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <BotaoOrcamento produto={produto} modelo={p.nome}>
                  Solicitar orçamento
                </BotaoOrcamento>
                <BotaoWhatsApp
                  mensagem={`Olá! Vi no site a peça "${p.nome}"${p.dimensoes ? ` (${p.dimensoes})` : ""} e gostaria de mais informações.`}
                  origem={`peca-${p.slug}`}
                />
              </div>
              {!sobMedida && (
                <p className="mt-6 text-sm text-cinza">Peça única do showroom: a disponibilidade pode mudar rápido.</p>
              )}
            </div>
          </div>
        </div>
      </section>
      <BlocoOrcamento titulo={`Interesse em ${p.nome}?`} produto={produto} modelo={p.nome} />
      <JsonLd
        dados={[
          migalhasJsonLd(migalhas),
          produtoJsonLd({ nome: p.nome, descricao: p.descricao, caminho: rotaPeca(p.slug), imagens: p.fotos.map((f) => f.url), categoria: v.nome }),
        ]}
      />
    </>
  );
}
