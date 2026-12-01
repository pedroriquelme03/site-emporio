"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { GradePecas } from "@/components/catalogo";
import type { Peca } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Filtro por grupo (Poltronas, Sofás, Mesas...) e campo de busca que leva para /busca. */
export function VitrinePecas({ pecas }: { pecas: Peca[] }) {
  const router = useRouter();
  const grupos = useMemo(() => {
    const c = new Map<string, number>();
    for (const p of pecas) if (p.grupo) c.set(p.grupo, (c.get(p.grupo) ?? 0) + 1);
    return [...c].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
  }, [pecas]);
  const [grupo, setGrupo] = useState("todos");
  const [termo, setTermo] = useState("");

  // ?grupo=Poltronas abre a vitrine já filtrada
  useEffect(() => {
    const g = new URLSearchParams(window.location.search).get("grupo");
    if (g && grupos.some(([nome]) => nome === g)) setGrupo(g);
  }, [grupos]);

  const lista = grupo === "todos" ? pecas : pecas.filter((p) => p.grupo === grupo);

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-linha pb-6 lg:flex-row lg:items-center lg:justify-between">
        {grupos.length > 1 ? (
          <div role="group" aria-label="Filtrar por tipo" className="sem-barra -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {[["todos", pecas.length] as [string, number], ...grupos].map(([g, n]) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrupo(g)}
                aria-pressed={grupo === g}
                className={cn(
                  "shrink-0 border px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors",
                  grupo === g ? "border-preto bg-preto text-branco" : "border-linha text-grafite hover:border-preto",
                )}
              >
                {g === "todos" ? "Todos" : g}
                <span className="ml-1.5 opacity-50">{n}</span>
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (termo.trim()) router.push(`/busca?q=${encodeURIComponent(termo.trim())}`);
          }}
          className="relative lg:w-80"
        >
          <label htmlFor="busca-vitrine" className="sr-only">
            Buscar peças
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-cinza" />
          <input
            id="busca-vitrine"
            type="search"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Buscar (ex.: poltrona)"
            className="campo pl-11"
          />
        </form>
      </div>
      <h2 className="sr-only">Peças disponíveis</h2>
      <p className="mb-8 mt-5 text-sm text-cinza" aria-live="polite">
        {lista.length} {lista.length === 1 ? "peça" : "peças"}
      </p>
      <GradePecas pecas={lista} />
    </div>
  );
}
