"use client";

import { useId, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import type { OpcoesFormulario } from "@/lib/data";
import { registrar } from "@/lib/analytics";
import { PRODUTOS_FORM, type ProdutoForm } from "@/lib/site";
import { cn } from "@/lib/utils";
import { linkWhatsApp, montarMensagem, type DadosOrcamento } from "./mensagem";

export type PreOrcamento = { produto?: ProdutoForm; modelo?: string; origem?: string };

const OUTRO = "Outro / ainda não sei";

/**
 * Formulário de orçamento: 5 campos, sem preço.
 * Ao enviar: grava o lead no banco, abre o WhatsApp com a mensagem pronta
 * e marca (best effort) que a pessoa seguiu para o WhatsApp.
 */
export function FormOrcamento({
  numero,
  opcoes,
  inicial,
  claro = false,
  compacto = false,
}: {
  numero: string;
  opcoes: OpcoesFormulario;
  inicial?: PreOrcamento;
  claro?: boolean;
  compacto?: boolean;
}) {
  const id = useId();
  const [d, setD] = useState<DadosOrcamento>({
    produto: inicial?.produto ?? "",
    modelo: inicial?.modelo ?? "",
    medidas: "",
    cidade: "",
    nome: "",
  });
  const [erros, setErros] = useState<Partial<Record<keyof DadosOrcamento, string>>>({});
  const [enviando, setEnviando] = useState(false);
  const mudar = (campo: keyof DadosOrcamento, valor: string) => {
    setD((v) => ({ ...v, [campo]: valor, ...(campo === "produto" ? { modelo: "" } : {}) }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  const grupos = d.produto ? opcoes[d.produto].filter((g) => g.itens.length) : [];
  const conhecidos = grupos.flatMap((g) => g.itens);
  const modeloFora = d.modelo && !conhecidos.includes(d.modelo) && d.modelo !== OUTRO;
  const rotuloModelo = d.produto === "servico" ? "Qual serviço?" : d.produto === "cortina" || d.produto === "persiana" ? "Modelo ou necessidade" : "Que tipo de peça?";

  function validar() {
    const e: typeof erros = {};
    if (!d.produto) e.produto = "Escolha o produto.";
    if (d.nome.trim().length < 2) e.nome = "Informe seu nome.";
    if (d.cidade.trim().length < 2) e.cidade = "Informe a cidade.";
    setErros(e);
    return Object.keys(e).length === 0;
  }

  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (enviando || !validar()) return;
    const honeypot = String(new FormData(ev.currentTarget).get("site") ?? "");
    setEnviando(true);

    const produtoNome = PRODUTOS_FORM.find((p) => p.valor === d.produto)?.nome ?? "";
    const utm = Object.fromEntries([...new URLSearchParams(window.location.search)].filter(([k]) => k.startsWith("utm_")));

    // 1) Grava o lead ANTES de abrir o WhatsApp: se a pessoa desistir, o contato já está salvo.
    let leadId: string | null = null;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 6000);
      const r = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          ...d,
          produto: produtoNome,
          origem_pagina: inicial?.origem ?? window.location.pathname,
          utm,
          site: honeypot,
        }),
      });
      clearTimeout(t);
      leadId = (await r.json().catch(() => null))?.id ?? null;
    } catch {
      // Se a gravação falhar, a pessoa segue para o WhatsApp mesmo assim.
    }
    registrar("lead_submit", { produto: d.produto, origem: inicial?.origem ?? window.location.pathname });

    // 2) Marca que seguiu para o WhatsApp (best effort; sobrevive à troca de página)
    if (leadId) {
      const corpo = JSON.stringify({ id: leadId });
      if (!navigator.sendBeacon?.("/api/leads/whatsapp", new Blob([corpo], { type: "application/json" }))) {
        fetch("/api/leads/whatsapp", { method: "POST", body: corpo, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
      }
    }
    registrar("whatsapp_click", { origem: "formulario" });

    // 3) Abre o WhatsApp na mesma aba (no celular, abre o app direto)
    window.location.href = linkWhatsApp(numero, montarMensagem(d));
    setTimeout(() => setEnviando(false), 3000);
  }

  const rotulo = cn("rotulo", claro && "text-branco/60");
  const campo = cn("campo", claro && "border-branco/20 bg-transparent text-branco placeholder:text-branco/35 focus:border-branco [&>option]:text-preto [&>optgroup]:text-preto");
  const msgErro = (c: keyof DadosOrcamento) =>
    erros[c] && (
      <p id={`${id}-${c}-erro`} className={cn("mt-1.5 text-xs", claro ? "text-dourado" : "text-red-700")}>
        {erros[c]}
      </p>
    );
  const aria = (c: keyof DadosOrcamento) => ({
    "aria-invalid": Boolean(erros[c]) || undefined,
    "aria-describedby": erros[c] ? `${id}-${c}-erro` : undefined,
  });

  return (
    <form onSubmit={enviar} noValidate className={cn("grid gap-5", !compacto && "md:grid-cols-2")}>
      <div>
        <label htmlFor={`${id}-produto`} className={rotulo}>
          Produto
        </label>
        <select id={`${id}-produto`} className={campo} value={d.produto} onChange={(e) => mudar("produto", e.target.value)} {...aria("produto")}>
          <option value="">Selecione</option>
          {PRODUTOS_FORM.map((p) => (
            <option key={p.valor} value={p.valor}>
              {p.nome}
            </option>
          ))}
        </select>
        {msgErro("produto")}
      </div>

      <div>
        <label htmlFor={`${id}-modelo`} className={rotulo}>
          {rotuloModelo} <span className="normal-case tracking-normal opacity-60">(opcional)</span>
        </label>
        <select
          id={`${id}-modelo`}
          className={campo}
          value={d.modelo}
          onChange={(e) => mudar("modelo", e.target.value)}
          disabled={!d.produto}
        >
          <option value="">{d.produto ? "Selecione" : "Escolha o produto primeiro"}</option>
          {modeloFora && <option value={d.modelo}>{d.modelo}</option>}
          {grupos.map((g) => (
            <optgroup key={g.grupo} label={g.grupo}>
              {g.itens.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </optgroup>
          ))}
          {d.produto && <option value={OUTRO}>{OUTRO}</option>}
        </select>
      </div>

      <div className={cn(!compacto && "md:col-span-2")}>
        <label htmlFor={`${id}-medidas`} className={rotulo}>
          Medidas aproximadas <span className="normal-case tracking-normal opacity-60">(opcional)</span>
        </label>
        <input
          id={`${id}-medidas`}
          className={campo}
          value={d.medidas}
          onChange={(e) => mudar("medidas", e.target.value)}
          placeholder="Ex.: 2 janelas: 2,00 x 1,50 e 1,20 x 1,00"
          maxLength={300}
        />
      </div>

      <div>
        <label htmlFor={`${id}-cidade`} className={rotulo}>
          Cidade
        </label>
        <input
          id={`${id}-cidade`}
          className={campo}
          value={d.cidade}
          onChange={(e) => mudar("cidade", e.target.value)}
          placeholder="Ex.: Foz do Iguaçu"
          autoComplete="address-level2"
          maxLength={80}
          {...aria("cidade")}
        />
        {msgErro("cidade")}
      </div>

      <div>
        <label htmlFor={`${id}-nome`} className={rotulo}>
          Nome
        </label>
        <input
          id={`${id}-nome`}
          className={campo}
          value={d.nome}
          onChange={(e) => mudar("nome", e.target.value)}
          autoComplete="name"
          maxLength={100}
          {...aria("nome")}
        />
        {msgErro("nome")}
      </div>

      {/* Campo invisível contra robôs */}
      <div aria-hidden="true" className="hidden">
        <label>
          Site <input type="text" name="site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={cn("flex flex-col gap-3", !compacto && "md:col-span-2 md:flex-row md:items-center md:justify-between")}>
        <p className={cn("text-xs", claro ? "text-branco/50" : "text-cinza")}>
          Você continua a conversa no WhatsApp, com a mensagem já pronta.
        </p>
        <button type="submit" disabled={enviando} className={claro ? "btn-branco" : "btn-preto"}>
          {enviando ? <Loader2 className="size-4 animate-spin" /> : null}
          Enviar pelo WhatsApp
          {!enviando && <ArrowRight className="size-4" />}
        </button>
      </div>
    </form>
  );
}
