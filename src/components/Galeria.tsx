"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Imagem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Foto } from "./Foto";

function legendaDe(img: Imagem) {
  return [img.legenda, img.tecido ? `Tecido: ${img.tecido}` : null].filter(Boolean).join(" · ");
}

/** Galeria principal do produto: foto grande + miniaturas + tela cheia. */
export function Galeria({ imagens, nome }: { imagens: Imagem[]; nome: string }) {
  const [atual, setAtual] = useState(0);
  const [tela, setTela] = useState<number | null>(null);

  if (!imagens.length) return <Foto alt={nome} className="aspect-[4/5] w-full" rotulo="Fotos em breve" />;

  const img = imagens[atual];
  return (
    <div>
      <button
        type="button"
        onClick={() => setTela(atual)}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-gelo"
        aria-label="Ampliar foto"
      >
        <Image
          src={img.url}
          alt={img.legenda || nome}
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover"
        />
        {(img.tecido || img.ambientada) && (
          <span className="absolute bottom-3 left-3 bg-branco/90 px-3 py-1.5 text-[11px] tracking-wide text-preto">
            {img.tecido ? `Tecido: ${img.tecido}` : "Ambiente real"}
          </span>
        )}
      </button>
      {imagens.length > 1 && (
        <div className="sem-barra mt-3 flex gap-2 overflow-x-auto">
          {imagens.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setAtual(i)}
              className={cn(
                "relative aspect-square w-20 shrink-0 overflow-hidden bg-gelo ring-offset-2 transition md:w-24",
                i === atual ? "ring-1 ring-preto" : "opacity-60 hover:opacity-100",
              )}
              aria-label={`Ver foto ${i + 1}`}
            >
              <Image src={m.url} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      {tela !== null && <TelaCheia imagens={imagens} inicio={tela} nome={nome} onFechar={() => setTela(null)} />}
    </div>
  );
}

/** Grade de fotos ambientadas (estilo "Ambientes"). */
export function GradeAmbientes({ imagens, nome }: { imagens: Imagem[]; nome: string }) {
  const [tela, setTela] = useState<number | null>(null);
  if (!imagens.length) return null;
  return (
    <>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4">
        {imagens.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setTela(i)}
            className={cn("group relative overflow-hidden bg-gelo text-left", i === 0 ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : "aspect-square")}
          >
            <Image
              src={m.url}
              alt={m.legenda || `${nome} instalada`}
              fill
              sizes="(min-width: 768px) 33vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {legendaDe(m) && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10 text-[12px] text-branco opacity-0 transition-opacity group-hover:opacity-100 max-md:opacity-100">
                {legendaDe(m)}
              </span>
            )}
          </button>
        ))}
      </div>
      {tela !== null && <TelaCheia imagens={imagens} inicio={tela} nome={nome} onFechar={() => setTela(null)} />}
    </>
  );
}

function TelaCheia({
  imagens,
  inicio,
  nome,
  onFechar,
}: {
  imagens: Imagem[];
  inicio: number;
  nome: string;
  onFechar: () => void;
}) {
  const [i, setI] = useState(inicio);
  const ir = useCallback((d: number) => setI((v) => (v + d + imagens.length) % imagens.length), [imagens.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
      if (e.key === "ArrowRight") ir(1);
      if (e.key === "ArrowLeft") ir(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [ir, onFechar]);

  const img = imagens[i];
  return (
    <div role="dialog" aria-modal="true" aria-label={`Fotos de ${nome}`} className="fixed inset-0 z-[60] flex flex-col bg-black/95">
      <div className="flex items-center justify-between p-4 text-branco/70">
        <span className="text-sm">
          {i + 1} / {imagens.length}
        </span>
        <button type="button" onClick={onFechar} className="p-2 hover:text-branco" aria-label="Fechar">
          <X className="size-6" />
        </button>
      </div>
      <div className="relative flex-1">
        <Image src={img.url} alt={img.legenda || nome} fill sizes="100vw" className="object-contain" />
        {imagens.length > 1 && (
          <>
            <button type="button" onClick={() => ir(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 p-3 text-branco/70 hover:text-branco" aria-label="Anterior">
              <ChevronLeft className="size-8" />
            </button>
            <button type="button" onClick={() => ir(1)} className="absolute right-2 top-1/2 -translate-y-1/2 p-3 text-branco/70 hover:text-branco" aria-label="Próxima">
              <ChevronRight className="size-8" />
            </button>
          </>
        )}
      </div>
      <p className="min-h-14 p-4 text-center text-sm text-branco/80">{legendaDe(img)}</p>
    </div>
  );
}
