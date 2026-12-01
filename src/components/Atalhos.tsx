import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { VITRINES, type Vitrine } from "@/lib/site";
import { Foto } from "./Foto";

const ORDEM: Vitrine[] = ["cortinas", "persianas", "moveis", "decoracao", "sob_medida"];

/** Atalhos para as cinco categorias. Usado no Início e em Produtos. */
export function AtalhosCategorias({ fotos }: { fotos: Record<string, { url: string; alt: string }> }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
      {ORDEM.map((k, i) => {
        const v = VITRINES[k];
        const foto = fotos[`categoria-${k.replace("_", "-")}`];
        return (
          <Link
            key={k}
            href={v.rota}
            className={`group relative block overflow-hidden ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}
          >
            <Foto
              src={foto?.url}
              alt={foto?.alt || v.nome}
              escuro
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={`${i < 2 ? "aspect-[4/3] lg:aspect-[16/10]" : "aspect-[4/3]"} transition-transform duration-700 group-hover:scale-[1.03]`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-branco md:p-8">
              <div>
                <h3 className="text-3xl md:text-4xl">{v.nome}</h3>
                <p className="mt-2 max-w-xs text-sm text-branco/70">{v.descricao}</p>
              </div>
              <ArrowUpRight className="size-6 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.25} />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
