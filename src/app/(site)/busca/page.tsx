import type { Metadata } from "next";
import { Search } from "lucide-react";
import { CartaoModelo, GradePecas } from "@/components/catalogo";
import { BotaoOrcamento } from "@/components/orcamento/Orcamento";
import { CabecalhoPagina, TituloSecao } from "@/components/ui";
import { buscarPecas, getModelos } from "@/lib/data";
import { normalizar } from "@/lib/utils";

export const metadata: Metadata = { title: "Busca", robots: { index: false, follow: true } };

type Props = { searchParams: Promise<{ q?: string }> };

export default async function Busca({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").slice(0, 80).trim();
  const [{ prontaEntrega, sobMedida }, modelos] = await Promise.all([buscarPecas(q), getModelos(null)]);
  const palavras = normalizar(q).split(/\s+/).filter((p) => p.length > 1);
  const modelosAchados = palavras.length
    ? modelos.filter((m) => palavras.every((w) => normalizar(`${m.nome} ${m.descricao_curta ?? ""}`).includes(w.replace(/s$/, ""))))
    : [];
  const total = prontaEntrega.length + sobMedida.length + modelosAchados.length;

  return (
    <>
      <CabecalhoPagina sobretitulo="Busca" titulo={q ? `Resultados para “${q}”` : "O que você procura?"}>
        <form action="/busca" role="search" className="relative mt-10 max-w-xl">
          <label htmlFor="q" className="sr-only">
            Buscar
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-branco/50" />
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Ex.: poltrona, sofá, blackout"
            className="campo border-branco/25 bg-transparent pl-11 text-branco placeholder:text-branco/40 focus:border-branco"
          />
        </form>
      </CabecalhoPagina>

      <div className="container-site pb-24">
        {q && total === 0 && (
          <div className="py-20 text-center">
            <p className="font-serif text-3xl">Nada encontrado para “{q}”.</p>
            <p className="mt-3 text-cinza">Conte o que você procura: muitas peças podem ser feitas sob medida.</p>
            <div className="mt-8">
              <BotaoOrcamento modelo={q} />
            </div>
          </div>
        )}
        {prontaEntrega.length > 0 && (
          <section className="pt-16">
            <TituloSecao sobretitulo={`${prontaEntrega.length} no showroom`} titulo="Pronta entrega" className="mb-10" />
            <GradePecas pecas={prontaEntrega} />
          </section>
        )}
        {sobMedida.length > 0 && (
          <section className="pt-20">
            <TituloSecao sobretitulo={`${sobMedida.length} modelos`} titulo="Sob medida" texto="Fabricamos em tamanho especial e personalizado." className="mb-10" />
            <GradePecas pecas={sobMedida} />
          </section>
        )}
        {modelosAchados.length > 0 && (
          <section className="pt-20">
            <TituloSecao sobretitulo="Cortinas e persianas" titulo="Modelos" className="mb-10" />
            <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {modelosAchados.map((m) => (
                <CartaoModelo key={m.id} modelo={m} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
