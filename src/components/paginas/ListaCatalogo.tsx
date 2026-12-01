import Image from "next/image";
import Link from "next/link";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Catalogo } from "@/components/Catalogo";
import { JsonLd, Migalhas, migalhasJsonLd, TituloSecao, Vazio } from "@/components/ui";
import { getCategorias, getFotosSite, getProdutos } from "@/lib/data";
import { TIPOS, whatsappLink } from "@/lib/site";

/** Catálogo de móveis ou decoração, com busca e filtros. */
export async function ListaCatalogo({ tipo, categoria }: { tipo: "movel" | "decoracao"; categoria?: string }) {
  const info = TIPOS[tipo];
  const [produtos, categorias, fotos] = await Promise.all([getProdutos(tipo), getCategorias(tipo), getFotosSite()]);
  const banner = fotos[`${tipo === "movel" ? "moveis" : "decoracao"}-banner`];
  const migalhas = [
    { nome: "Home", href: "/" },
    { nome: "Produtos", href: "/produtos" },
    { nome: info.plural, href: info.rota },
  ];

  return (
    <>
      <section className="relative bg-preto pb-16 pt-36 text-branco md:pb-20 md:pt-44">
        {banner && (
          <>
            <Image src={banner.url} alt={banner.alt || info.plural} fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-black/55" />
          </>
        )}
        <div className="container-site relative">
          <Migalhas itens={migalhas} claro />
          <TituloSecao
            as="h1"
            claro
            sobretitulo="Showroom em Foz do Iguaçu"
            titulo={tipo === "movel" ? "Móveis" : "Decoração"}
            texto={
              tipo === "movel"
                ? "Peças à pronta entrega no showroom e modelos sob encomenda, com possibilidade de medidas especiais, tecidos e acabamentos personalizados."
                : "Objetos, vasos, luminárias, tapetes e detalhes escolhidos para completar o seu ambiente."
            }
          />
        </div>
      </section>

      <section className="pb-24 pt-2">
        <div className="container-site">
          {produtos.length ? (
            <Catalogo produtos={produtos} categorias={categorias} categoriaInicial={categoria} />
          ) : (
            <div className="pt-16">
              <Vazio titulo="Catálogo em atualização" texto="Estamos cadastrando as peças. Fale com a gente para saber o que está disponível no showroom.">
                <a href={whatsappLink(`Olá! Gostaria de saber o que vocês têm de ${info.plural.toLowerCase()}.`)} target="_blank" rel="noopener" className="btn-preto">
                  Consultar no WhatsApp
                </a>
              </Vazio>
            </div>
          )}
        </div>
      </section>

      {tipo === "movel" && (
        <section className="bg-gelo py-20 md:py-24">
          <div className="container-site grid gap-10 md:grid-cols-2">
            <div>
              <p className="sobretitulo">No showroom</p>
              <h2 className="mt-3 text-3xl md:text-4xl">Pronta entrega</h2>
              <p className="mt-4 max-w-md leading-relaxed text-cinza">
                Peças disponíveis na loja para você ver, sentir o tecido e levar para casa. Como são unidades do
                showroom, a disponibilidade muda rápido.
              </p>
            </div>
            <div>
              <p className="sobretitulo">Sob encomenda</p>
              <h2 className="mt-3 text-3xl md:text-4xl">Do seu jeito</h2>
              <p className="mt-4 max-w-md leading-relaxed text-cinza">
                Modelos produzidos para o seu projeto, com escolha de medidas, tecidos, cores e acabamentos. Consulte
                prazos e possibilidades com a nossa equipe.
              </p>
              <Link href="#orcamento" className="link-sublinhado mt-6">
                Pedir orçamento
              </Link>
            </div>
          </div>
        </section>
      )}

      <BlocoOrcamento categoria={tipo} origem={`lista-${tipo}`} />
      <JsonLd dados={migalhasJsonLd(migalhas)} />
    </>
  );
}
