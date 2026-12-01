"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { Foto as FotoT } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Foto } from "./Foto";

type Filtro = "ambientado" | "produto" | "todas";

const legendaDe = (f: FotoT) => f.legenda?.trim() || "";
const tecidoDe = (f: FotoT) => (f.tecido_utilizado?.trim() ? `Tecido utilizado: ${f.tecido_utilizado.trim()}` : "");

/**
 * Galeria grande com filtro "No ambiente" / "Produto" (as ambientadas vêm primeiro),
 * miniaturas e lightbox com legenda e tecido utilizado.
 */
export function Galeria({ fotos, nome, comFiltro = true }: { fotos: FotoT[]; nome: string; comFiltro?: boolean }) {
  const ambientadas = useMemo(() => fotos.filter((f) => f.tipo === "ambientado"), [fotos]);
  const produto = useMemo(() => fotos.filter((f) => f.tipo !== "ambientado"), [fotos]);
  const temDois = comFiltro && ambientadas.length > 0 && produto.length > 0;
  const [filtro, setFiltro] = useState<Filtro>(temDois ? "ambientado" : "todas");
  const lista = filtro === "ambientado" ? ambientadas : filtro === "produto" ? produto : [...ambientadas, ...produto];
  const [atual, setAtual] = useState(0);
  const [tela, setTela] = useState<number | null>(null);

  if (!fotos.length) return <Foto alt={nome} className="aspect-[4/3] w-full" rotulo="Fotos em breve" />;

  const foto = lista[Math.min(atual, lista.length - 1)];
  const textoFoto = [legendaDe(foto), tecidoDe(foto)].filter(Boolean).join(" · ");

  return (
    <div>
      {temDois && (
        <div role="tablist" aria-label="Tipo de foto" className="mb-4 flex gap-6 border-b border-linha">
          {(
            [
              ["ambientado", `No ambiente (${ambientadas.length})`],
              ["produto", `Produto (${produto.length})`],
            ] as const
          ).map(([v, rotulo]) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={filtro === v}
              onClick={() => {
                setFiltro(v);
                setAtual(0);
              }}
              className={cn(
                "-mb-px border-b pb-3 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors",
                filtro === v ? "border-preto text-preto" : "border-transparent text-cinza hover:text-preto",
              )}
            >
              {rotulo}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setTela(lista.indexOf(foto))}
        className="group relative block aspect-[4/3] w-full overflow-hidden bg-gelo"
        aria-label={`Ampliar foto: ${foto.alt || nome}`}
      >
        <Image src={foto.url} alt={foto.alt || nome} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        <span className="absolute right-3 top-3 grid size-9 place-items-center bg-branco/90 text-preto opacity-0 transition-opacity group-hover:opacity-100 max-md:opacity-100">
          <Expand className="size-4" />
        </span>
      </button>
      <p className="mt-3 min-h-5 text-sm text-cinza">{textoFoto}</p>

      {lista.length > 1 && (
        <div className="sem-barra mt-3 flex gap-2 overflow-x-auto">
          {lista.map((f, i) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setAtual(i)}
              className={cn(
                "relative aspect-square w-20 shrink-0 overflow-hidden bg-gelo transition md:w-24",
                f.id === foto.id ? "ring-1 ring-preto ring-offset-2" : "opacity-60 hover:opacity-100",
              )}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={f.id === foto.id}
            >
              <Image src={f.url} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {tela !== null && <Lightbox fotos={lista} inicio={tela} nome={nome} onFechar={() => setTela(null)} />}
    </div>
  );
}

/** Tela cheia: setas, teclado, legenda e "Tecido utilizado". */
export function Lightbox({ fotos, inicio, nome, onFechar }: { fotos: FotoT[]; inicio: number; nome: string; onFechar: () => void }) {
  const [i, setI] = useState(inicio);
  const fechar = useRef<HTMLButtonElement>(null);
  const ir = useCallback((d: number) => setI((v) => (v + d + fotos.length) % fotos.length), [fotos.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
      if (e.key === "ArrowRight") ir(1);
      if (e.key === "ArrowLeft") ir(-1);
    };
    const toque = { x: 0 };
    const ini = (e: TouchEvent) => (toque.x = e.touches[0].clientX);
    const fim = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - toque.x;
      if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("touchstart", ini);
    document.addEventListener("touchend", fim);
    document.body.style.overflow = "hidden";
    fechar.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("touchstart", ini);
      document.removeEventListener("touchend", fim);
      document.body.style.overflow = "";
    };
  }, [ir, onFechar]);

  const f = fotos[i];
  return (
    <div role="dialog" aria-modal="true" aria-label={`Fotos de ${nome}`} className="fixed inset-0 z-[60] flex flex-col bg-black/95">
      <div className="flex items-center justify-between p-4 text-branco/70">
        <span className="text-sm">
          {i + 1} / {fotos.length}
        </span>
        <button ref={fechar} type="button" onClick={onFechar} className="p-2 hover:text-branco" aria-label="Fechar">
          <X className="size-6" />
        </button>
      </div>
      <div className="relative flex-1">
        <Image src={f.url} alt={f.alt || nome} fill sizes="100vw" className="object-contain" />
        {fotos.length > 1 && (
          <>
            <button type="button" onClick={() => ir(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 p-3 text-branco/70 hover:text-branco" aria-label="Foto anterior">
              <ChevronLeft className="size-8" />
            </button>
            <button type="button" onClick={() => ir(1)} className="absolute right-2 top-1/2 -translate-y-1/2 p-3 text-branco/70 hover:text-branco" aria-label="Próxima foto">
              <ChevronRight className="size-8" />
            </button>
          </>
        )}
      </div>
      <div className="min-h-16 p-4 text-center text-sm text-branco/85">
        {legendaDe(f) && <p>{legendaDe(f)}</p>}
        {tecidoDe(f) && <p className="mt-1 text-dourado">{tecidoDe(f)}</p>}
      </div>
    </div>
  );
}
