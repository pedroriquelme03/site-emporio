import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Foto } from "@/components/Foto";
import { CabecalhoPagina } from "@/components/ui";
import { getFotosSite } from "@/lib/data";
import { meta } from "@/lib/seo";
import { TIPOS, type Tipo } from "@/lib/site";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Produtos: cortinas, persianas, móveis e decoração",
  descricao:
    "Conheça os produtos da Empório das Cortinas em Foz do Iguaçu: cortinas e persianas sob medida, móveis à pronta entrega e sob encomenda e decoração.",
  caminho: "/produtos",
});

const ITENS: { tipo: Tipo; foto: string }[] = [
  { tipo: "cortina", foto: "categoria-cortinas" },
  { tipo: "persiana", foto: "categoria-persianas" },
  { tipo: "movel", foto: "categoria-moveis" },
  { tipo: "decoracao", foto: "categoria-decoracao" },
];

export default async function Produtos() {
  const fotos = await getFotosSite();
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Produtos"
        titulo="Para vestir janelas e compor ambientes."
        texto="Produtos sob medida feitos no nosso ateliê e uma curadoria de móveis e decoração no showroom."
      />
      <section className="py-20 md:py-28">
        <div className="container-site grid gap-16 md:gap-24">
          {ITENS.map(({ tipo, foto }, i) => (
            <Link
              key={tipo}
              href={TIPOS[tipo].rota}
              className={`group grid items-center gap-8 md:grid-cols-2 md:gap-16 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}
            >
              <Foto
                src={fotos[foto]?.url}
                alt={fotos[foto]?.alt || TIPOS[tipo].plural}
                rotulo={TIPOS[tipo].plural}
                className="aspect-[4/3] transition-transform duration-700 group-hover:scale-[1.01]"
              />
              <div>
                <p className="sobretitulo">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="mt-4 text-5xl md:text-6xl">{TIPOS[tipo].plural}</h2>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-cinza">{TIPOS[tipo].descricao}</p>
                <span className="link-sublinhado mt-8">
                  Ver {TIPOS[tipo].plural.toLowerCase()} <ArrowUpRight className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <BlocoOrcamento origem="produtos" />
    </>
  );
}
