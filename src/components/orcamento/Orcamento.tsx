"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { OpcoesFormulario } from "@/lib/data";
import { registrar } from "@/lib/analytics";
import type { ProdutoForm } from "@/lib/site";
import { cn } from "@/lib/utils";
import { FormOrcamento, type PreOrcamento } from "./FormOrcamento";
import { linkWhatsApp } from "./mensagem";

type Ctx = { numero: string; opcoes: OpcoesFormulario; abrir: (pre?: PreOrcamento) => void };
const Contexto = createContext<Ctx | null>(null);

export function useOrcamento() {
  return useContext(Contexto);
}

/** Guarda o número e as opções do formulário e mostra o modal de orçamento. */
export function OrcamentoProvider({
  numero,
  opcoes,
  children,
}: {
  numero: string;
  opcoes: OpcoesFormulario;
  children: React.ReactNode;
}) {
  const [aberto, setAberto] = useState<PreOrcamento | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const abrir = useCallback((pre: PreOrcamento = {}) => setAberto({ ...pre, origem: pre.origem ?? window.location.pathname }), []);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  return (
    <Contexto.Provider value={{ numero, opcoes, abrir }}>
      {children}
      <dialog
        ref={dialogo}
        onClose={() => setAberto(null)}
        onClick={(e) => e.target === dialogo.current && setAberto(null)}
        aria-labelledby="titulo-orcamento"
        className="m-auto w-[calc(100%-2rem)] max-w-2xl bg-transparent p-0 backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        {aberto && (
          <div className="relative max-h-[90dvh] overflow-y-auto bg-preto p-6 text-branco md:p-10">
            <button
              type="button"
              onClick={() => setAberto(null)}
              className="absolute right-3 top-3 p-2 text-branco/60 hover:text-branco"
              aria-label="Fechar"
            >
              <X className="size-5" />
            </button>
            <div className="mb-3 flex items-center gap-4">
              <span className="filete" />
              <p className="sobretitulo text-branco/60">Orçamento</p>
            </div>
            <h2 id="titulo-orcamento" className="mb-8 text-3xl md:text-4xl">
              {aberto.modelo ? `Orçamento: ${aberto.modelo}` : "Conte o que você precisa"}
            </h2>
            <FormOrcamento numero={numero} opcoes={opcoes} inicial={aberto} claro />
          </div>
        )}
      </dialog>
    </Contexto.Provider>
  );
}

/**
 * CTA de orçamento. Abre o modal com produto e modelo já preenchidos.
 * Sem JavaScript (ou fora do provider), vira um link para /orcamento com os mesmos dados.
 */
export function BotaoOrcamento({
  produto,
  modelo,
  children = "Solicitar orçamento",
  className = "btn-preto",
}: {
  produto?: ProdutoForm;
  modelo?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const ctx = useOrcamento();
  const qs = new URLSearchParams();
  if (produto) qs.set("produto", produto);
  if (modelo) qs.set("modelo", modelo);
  const href = `/orcamento${qs.size ? `?${qs}` : ""}`;
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (!ctx) return;
        e.preventDefault();
        ctx.abrir({ produto, modelo });
      }}
    >
      {children}
    </a>
  );
}

/** Link direto para o WhatsApp com uma mensagem (ex.: com o nome da peça). Registra o clique. */
export function BotaoWhatsApp({
  mensagem,
  origem,
  children = "Falar no WhatsApp",
  className = "btn-contorno",
  numero,
}: {
  mensagem: string;
  origem: string;
  children?: React.ReactNode;
  className?: string;
  numero?: string;
}) {
  const ctx = useOrcamento();
  const n = numero ?? ctx?.numero ?? "";
  return (
    <a
      href={linkWhatsApp(n, mensagem)}
      target="_blank"
      rel="noopener"
      onClick={() => registrar("whatsapp_click", { origem })}
      className={cn(className)}
    >
      {children}
    </a>
  );
}

/** Formulário embutido na página (usa o número e as opções do provider). */
export function FormOrcamentoEmbutido({ inicial, claro = false }: { inicial?: PreOrcamento; claro?: boolean }) {
  const ctx = useOrcamento();
  if (!ctx) return null;
  return <FormOrcamento numero={ctx.numero} opcoes={ctx.opcoes} inicial={inicial} claro={claro} />;
}
