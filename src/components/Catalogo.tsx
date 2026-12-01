"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Categoria, Produto } from "@/lib/types";
import { cn, normalizar } from "@/lib/utils";
import { ProdutoCard } from "./ProdutoCard";

type FiltroDisp = "todos" | "showroom" | "encomenda";

export function Catalogo({
  produtos,
  categorias,
  categoriaInicial,
  mostrarDisponibilidade = true,
}: {
  produtos: Produto[];
  categorias: Categoria[];
  categoriaInicial?: string;
  mostrarDisponibilidade?: boolean;
}) {
  const [busca, setBusca] = useState("");
  const [cat, setCat] = useState(categoriaInicial ?? "todas");
  const [disp, setDisp] = useState<FiltroDisp>("todos");
  const [ordem, setOrdem] = useState<"destaque" | "nome" | "recentes">("destaque");

  const contagem = useMemo(() => {
    const c: Record<string, number> = {};
    produtos.forEach((p) => p.categoria?.slug && (c[p.categoria.slug] = (c[p.categoria.slug] ?? 0) + 1));
    return c;
  }, [produtos]);

  const categoriasComItens = categorias.filter((c) => contagem[c.slug]);
  const temShowroom = produtos.some((p) => p.disponibilidade === "showroom");
  const temEncomenda = produtos.some((p) => p.disponibilidade === "encomenda");

  const lista = useMemo(() => {
    const termo = normalizar(busca).trim();
    const r = produtos.filter((p) => {
      if (cat !== "todas" && p.categoria?.slug !== cat) return false;
      if (disp !== "todos" && p.disponibilidade !== disp) return false;
      if (!termo) return true;
      return normalizar([p.nome, p.resumo, p.categoria?.nome, p.codigo, ...(p.caracteristicas ?? [])].join(" ")).includes(termo);
    });
    if (ordem === "nome") r.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    if (ordem === "recentes") r.sort((a, b) => b.atualizado_em.localeCompare(a.atualizado_em));
    return r;
  }, [produtos, busca, cat, disp, ordem]);

  const limpar = () => {
    setBusca("");
    setCat("todas");
    setDisp("todos");
  };

  return (
    <div>
      <div className="sticky top-18 z-30 -mx-4 border-b border-linha bg-branco/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 md:top-20 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Buscar</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-cinza" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, material, categoria…"
              className="campo pl-11"
            />
          </label>
          <div className="flex gap-3">
            {mostrarDisponibilidade && temShowroom && temEncomenda && (
              <select
                value={disp}
                onChange={(e) => setDisp(e.target.value as FiltroDisp)}
                className="campo w-auto flex-1 lg:flex-none"
                aria-label="Disponibilidade"
              >
                <option value="todos">Todos</option>
                <option value="showroom">No showroom</option>
                <option value="encomenda">Sob encomenda</option>
              </select>
            )}
            <select
              value={ordem}
              onChange={(e) => setOrdem(e.target.value as typeof ordem)}
              className="campo w-auto flex-1 lg:flex-none"
              aria-label="Ordenar"
            >
              <option value="destaque">Destaques</option>
              <option value="nome">Nome (A–Z)</option>
              <option value="recentes">Novidades</option>
            </select>
          </div>
        </div>
        {categoriasComItens.length > 1 && (
          <div className="sem-barra -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {[{ slug: "todas", nome: "Todas" }, ...categoriasComItens].map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCat(c.slug)}
                aria-pressed={cat === c.slug}
                className={cn(
                  "shrink-0 border px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors",
                  cat === c.slug ? "border-preto bg-preto text-branco" : "border-linha text-grafite hover:border-preto",
                )}
              >
                {c.nome}
                {c.slug !== "todas" && <span className="ml-1.5 opacity-50">{contagem[c.slug]}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="mt-6 text-sm text-cinza" aria-live="polite">
        {lista.length} {lista.length === 1 ? "item" : "itens"}
      </p>

      {lista.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {lista.map((p) => (
            <ProdutoCard key={p.id} produto={p} mostrarSelo={mostrarDisponibilidade} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="font-serif text-2xl">Nenhum item encontrado.</p>
          <button type="button" onClick={limpar} className="link-sublinhado mt-6">
            <X className="size-3.5" /> Limpar filtros
          </button>
        </div>
      )}
    </div>
  );
}
