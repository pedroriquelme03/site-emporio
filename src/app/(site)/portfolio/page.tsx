import Link from "next/link";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Foto } from "@/components/Foto";
import { CabecalhoPagina, TituloSecao, Vazio } from "@/components/ui";
import { ETAPAS } from "@/lib/conteudo";
import { getFotosSite, getProjetos } from "@/lib/data";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Portfólio: projetos de cortinas e persianas",
  descricao:
    "Projetos de cortinas, persianas e ambientes executados pela Empório das Cortinas em Foz do Iguaçu. Conheça nosso ateliê, a produção e a equipe de instalação.",
  caminho: "/portfolio",
});

export default async function Portfolio() {
  const [projetos, fotos] = await Promise.all([getProjetos(), getFotosSite()]);
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Portfólio"
        titulo="Projetos que saíram do nosso ateliê."
        texto="Ambientes reais em Foz do Iguaçu e região, do primeiro contato à instalação."
      />

      <section className="py-20 md:py-28">
        <div className="container-site">
          {projetos.length ? (
            <div className="grid gap-x-6 gap-y-14 md:grid-cols-2">
              {projetos.map((p, i) => (
                <Link key={p.id} href={`/portfolio/${p.slug}`} className={`group ${i % 3 === 0 ? "md:col-span-2" : ""}`}>
                  <Foto
                    src={p.capa_url || p.imagens?.[0]?.url}
                    alt={p.titulo}
                    sizes={i % 3 === 0 ? "100vw" : "(min-width: 768px) 50vw, 100vw"}
                    className={`${i % 3 === 0 ? "aspect-[16/8]" : "aspect-[4/3]"} transition-transform duration-700 group-hover:scale-[1.01]`}
                  />
                  <div className="mt-5 flex items-baseline justify-between gap-6">
                    <h2 className="text-3xl">{p.titulo}</h2>
                    {p.local && <p className="sobretitulo shrink-0">{p.local}</p>}
                  </div>
                  {p.resumo && <p className="mt-2 max-w-2xl text-cinza">{p.resumo}</p>}
                </Link>
              ))}
            </div>
          ) : (
            <Vazio titulo="Projetos em breve" texto="Estamos selecionando os projetos para publicar aqui." />
          )}
        </div>
      </section>

      {/* Processo */}
      <section className="bg-preto py-20 text-branco md:py-28">
        <div className="container-site">
          <TituloSecao
            claro
            sobretitulo="Processo"
            titulo="Como um projeto acontece."
            texto="Estrutura e equipe próprias em todas as etapas."
          />
          <ol className="mt-16 grid gap-px bg-branco/10 md:grid-cols-2 lg:grid-cols-3">
            {ETAPAS.map((e, i) => (
              <li key={e.titulo} className="bg-preto p-8 md:p-10">
                <span className="font-serif text-5xl text-dourado">{i + 1}</span>
                <h3 className="mt-4 text-2xl">{e.titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-branco/60">{e.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-site grid gap-16">
          <BlocoFoto
            fotoA={fotos["visita-tecnica"]}
            rotulo="Visita técnica"
            titulo="Visita técnica"
            texto="Antes de qualquer projeto, vamos até o local. Medimos cada vão, avaliamos parede, forro, tomadas e incidência de sol, e conversamos sobre o uso de cada ambiente."
          />
          <BlocoFoto
            inverter
            fotoA={fotos["atelie-1"]}
            fotoB={fotos["producao"]}
            rotulo="Ateliê"
            titulo="Produção no ateliê próprio"
            texto="As cortinas são cortadas, costuradas e finalizadas no nosso ateliê. Isso nos dá controle sobre o acabamento, as medidas e o prazo de entrega."
          />
          <BlocoFoto
            fotoA={fotos["equipe-instalacao"]}
            rotulo="Equipe de instalação"
            titulo="Instalação com equipe uniformizada"
            texto="Nossos instaladores são da casa, uniformizados e treinados. Protegem o ambiente, instalam, conferem o funcionamento e deixam tudo limpo."
          />
          <BlocoFoto
            inverter
            fotoA={fotos["pos-venda"]}
            rotulo="Pós-venda"
            titulo="Acompanhamento pós-venda"
            texto="Depois da entrega, seguimos à disposição para ajustes, manutenção, lavagem e garantia."
          />
        </div>
      </section>

      <BlocoOrcamento origem="portfolio" titulo="Quer um projeto assim?" />
    </>
  );
}

function BlocoFoto({
  fotoA,
  fotoB,
  rotulo,
  titulo,
  texto,
  inverter = false,
}: {
  fotoA?: { url: string; alt: string | null };
  fotoB?: { url: string; alt: string | null };
  rotulo: string;
  titulo: string;
  texto: string;
  inverter?: boolean;
}) {
  return (
    <div className={`grid items-center gap-10 md:grid-cols-2 md:gap-16 ${inverter ? "md:[&>*:first-child]:order-2" : ""}`}>
      <div className={fotoB ? "grid grid-cols-2 gap-4" : ""}>
        <Foto src={fotoA?.url} alt={fotoA?.alt || rotulo} rotulo={rotulo} className={fotoB ? "aspect-[3/4]" : "aspect-[4/3]"} />
        {fotoB && <Foto src={fotoB.url} alt={fotoB.alt || rotulo} rotulo={rotulo} className="mt-10 aspect-[3/4]" />}
      </div>
      <div>
        <span className="filete" />
        <h2 className="mt-6 text-4xl">{titulo}</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-cinza">{texto}</p>
      </div>
    </div>
  );
}
