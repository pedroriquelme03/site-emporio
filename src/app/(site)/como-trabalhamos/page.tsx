import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Foto } from "@/components/Foto";
import { CabecalhoPagina, JsonLd, migalhasJsonLd } from "@/components/ui";
import { ETAPAS } from "@/lib/conteudo";
import { getFotosSite } from "@/lib/data";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Como trabalhamos: ateliê e equipe de instalação próprios",
  descricao:
    "Do atendimento e visita técnica à produção no nosso ateliê, instalação com equipe própria e pós-venda. Veja como fazemos suas cortinas e persianas em Foz do Iguaçu.",
  caminho: "/como-trabalhamos",
});

/** Timeline do passo a passo. O objetivo é mostrar que o ateliê e os instaladores são da loja. */
export default async function ComoTrabalhamos() {
  const fotos = await getFotosSite();
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Como trabalhamos"
        titulo="Do primeiro contato à instalação, tudo com a nossa equipe"
        texto="Ateliê próprio e instaladores da casa: quem mede, produz e instala é a mesma equipe que responde por você depois."
      />

      <section className="secao">
        <div className="container-site">
          <ol className="relative">
            <span aria-hidden="true" className="absolute bottom-0 left-[1.15rem] top-0 w-px bg-linha md:left-1/2" />
            {ETAPAS.map((e, i) => {
              const foto = fotos[e.foto];
              const par = i % 2 === 1;
              return (
                <li key={e.titulo} className="relative grid gap-8 pb-20 pl-14 last:pb-0 md:grid-cols-2 md:gap-20 md:pl-0">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 grid size-9 place-items-center rounded-full border border-dourado bg-branco font-serif text-lg text-preto md:left-1/2 md:-translate-x-1/2"
                  >
                    {i + 1}
                  </span>
                  <div className={par ? "md:order-2 md:pt-1" : "md:pr-4 md:pt-1 md:text-right"}>
                    <p className="sobretitulo">Passo {i + 1}</p>
                    <h2 className="mt-3 text-4xl md:text-5xl">{e.titulo}</h2>
                    <p className={`mt-5 max-w-md leading-relaxed text-cinza ${par ? "" : "md:ml-auto"}`}>{e.texto}</p>
                  </div>
                  <Foto
                    src={foto?.url}
                    alt={foto?.alt || e.titulo}
                    pendente={e.rotuloFoto}
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className={`aspect-[4/3] ${par ? "md:order-1" : ""}`}
                  />
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <BlocoOrcamento titulo="Vamos começar pelo passo 1?" texto="Conte o que você precisa. A gente responde pelo WhatsApp e agenda a visita técnica." />
      <JsonLd
        dados={migalhasJsonLd([
          { nome: "Início", href: "/" },
          { nome: "Como trabalhamos", href: "/como-trabalhamos" },
        ])}
      />
    </>
  );
}
