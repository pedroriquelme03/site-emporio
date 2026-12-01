"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

export type CategoriaForm = "cortina" | "persiana" | "movel" | "decoracao" | "servico";

const CATEGORIAS: { valor: CategoriaForm; nome: string }[] = [
  { valor: "cortina", nome: "Cortinas" },
  { valor: "persiana", nome: "Persianas" },
  { valor: "movel", nome: "Móveis" },
  { valor: "decoracao", nome: "Decoração" },
  { valor: "servico", nome: "Serviços (lavagem, manutenção…)" },
];

const SUGESTOES: Record<CategoriaForm, string[]> = {
  cortina: ["Escurecer o quarto", "Privacidade", "Reduzir calor", "Sala", "Motorizada"],
  persiana: ["Escritório", "Bloquear sol", "Blackout", "Varanda", "Motorizada"],
  movel: ["Sala de estar", "Sala de jantar", "Quarto", "Medida especial"],
  decoracao: ["Presente", "Sala", "Mesa posta", "Completar projeto"],
  servico: ["Lavagem", "Higienização", "Manutenção", "Instalação"],
};

const CHAVE_LOCAL = "emporio-contato";

export function FormOrcamento({
  modelos,
  categoriaInicial,
  modeloInicial,
  origem = "formulario",
  compacto = false,
  claro = false,
}: {
  modelos: { categoria: CategoriaForm; nome: string }[];
  categoriaInicial?: CategoriaForm;
  modeloInicial?: string;
  origem?: string;
  compacto?: boolean;
  claro?: boolean;
}) {
  const [nome, setNome] = useState("");
  const [whats, setWhats] = useState("");
  const [categoria, setCategoria] = useState<CategoriaForm | "">(categoriaInicial ?? "");
  const [modelo, setModelo] = useState(modeloInicial ?? "");
  const [necessidade, setNecessidade] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_LOCAL) ?? "{}");
      if (salvo.nome) setNome(salvo.nome);
      if (salvo.whats) setWhats(salvo.whats);
    } catch {}
  }, []);

  const opcoesModelo = useMemo(
    () => (categoria ? modelos.filter((m) => m.categoria === categoria).map((m) => m.nome) : []),
    [categoria, modelos],
  );

  const formatarWhats = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };

  const addSugestao = (s: string) =>
    setNecessidade((n) => (n.toLowerCase().includes(s.toLowerCase()) ? n : n ? `${n}, ${s.toLowerCase()}` : s));

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    const digitos = whats.replace(/\D/g, "");
    if (nome.trim().length < 2) return setErro("Informe seu nome.");
    if (digitos.length < 10) return setErro("Informe um WhatsApp com DDD.");

    const honeypot = (new FormData(e.currentTarget).get("empresa") as string) ?? "";
    const nomeCat = CATEGORIAS.find((c) => c.valor === categoria)?.nome;
    const params = new URLSearchParams(window.location.search);
    const utm = Object.fromEntries([...params].filter(([k]) => k.startsWith("utm_")));

    setEnviando(true);
    try {
      localStorage.setItem(CHAVE_LOCAL, JSON.stringify({ nome: nome.trim(), whats }));
    } catch {}

    // Grava o lead ANTES de abrir o WhatsApp. Se a pessoa não enviar a mensagem, o contato já está salvo.
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        signal: ctrl.signal,
        body: JSON.stringify({
          nome: nome.trim(),
          whatsapp: digitos,
          categoria: nomeCat ?? "",
          modelo: modelo.trim(),
          necessidade: necessidade.trim(),
          pagina: window.location.pathname,
          origem,
          utm,
          empresa: honeypot,
        }),
      });
      clearTimeout(t);
    } catch {
      // Mesmo se a gravação falhar, a pessoa segue para o WhatsApp.
    }

    const linhas = [`Olá! Meu nome é ${nome.trim()} e gostaria de um orçamento.`];
    if (nomeCat) linhas.push(`• Categoria: ${nomeCat}`);
    if (modelo.trim()) linhas.push(`• Modelo: ${modelo.trim()}`);
    if (necessidade.trim()) linhas.push(`• O que preciso: ${necessidade.trim()}`);
    linhas.push("", "(Enviado pelo site)");
    window.location.href = whatsappLink(linhas.join("\n"));
  }

  const rotulo = cn("rotulo", claro && "text-branco/60");
  const campo = cn("campo", claro && "border-branco/20 bg-transparent text-branco placeholder:text-branco/35 focus:border-branco");

  return (
    <form onSubmit={enviar} noValidate className={cn("grid gap-5", !compacto && "md:grid-cols-2")}>
      <div>
        <label htmlFor="orc-nome" className={rotulo}>
          Nome
        </label>
        <input id="orc-nome" className={campo} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" required />
      </div>
      <div>
        <label htmlFor="orc-whats" className={rotulo}>
          WhatsApp
        </label>
        <input
          id="orc-whats"
          className={campo}
          value={whats}
          onChange={(e) => setWhats(formatarWhats(e.target.value))}
          inputMode="tel"
          autoComplete="tel"
          placeholder="(45) 99999-9999"
          required
        />
      </div>
      <div>
        <label htmlFor="orc-cat" className={rotulo}>
          Categoria
        </label>
        <select
          id="orc-cat"
          className={cn(campo, claro && "[&>option]:text-preto")}
          value={categoria}
          onChange={(e) => {
            setCategoria(e.target.value as CategoriaForm);
            setModelo("");
          }}
        >
          <option value="">Selecione</option>
          {CATEGORIAS.map((c) => (
            <option key={c.valor} value={c.valor}>
              {c.nome}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="orc-modelo" className={rotulo}>
          Modelo <span className="normal-case tracking-normal opacity-60">(opcional)</span>
        </label>
        <input
          id="orc-modelo"
          className={campo}
          value={modelo}
          onChange={(e) => setModelo(e.target.value)}
          list="orc-modelos"
          placeholder={categoria ? "Escolha ou escreva" : "Escolha a categoria primeiro"}
        />
        <datalist id="orc-modelos">
          {opcoesModelo.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </div>
      <div className={cn(!compacto && "md:col-span-2")}>
        <label htmlFor="orc-nec" className={rotulo}>
          O que você precisa?
        </label>
        <textarea
          id="orc-nec"
          className={cn(campo, "min-h-24 resize-y")}
          value={necessidade}
          onChange={(e) => setNecessidade(e.target.value)}
          placeholder="Ex.: 2 janelas no quarto, quero escurecer e reduzir o calor."
          maxLength={1500}
        />
        {categoria && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SUGESTOES[categoria].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addSugestao(s)}
                className={cn(
                  "border px-3 py-1.5 text-[11px] tracking-wide transition-colors",
                  claro ? "border-branco/25 text-branco/75 hover:border-branco" : "border-linha text-grafite hover:border-preto",
                )}
              >
                + {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Campo invisível contra robôs */}
      <input type="text" name="empresa" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <div className={cn("flex flex-col gap-3", !compacto && "md:col-span-2 md:flex-row md:items-center md:justify-between")}>
        <p className={cn("text-xs", claro ? "text-branco/50" : "text-cinza")}>
          Ao enviar, você será direcionado ao nosso WhatsApp com a mensagem pronta.
        </p>
        <button type="submit" disabled={enviando} className={claro ? "btn-branco" : "btn-preto"}>
          {enviando ? <Loader2 className="size-4 animate-spin" /> : null}
          Enviar pelo WhatsApp
          {!enviando && <ArrowRight className="size-4" />}
        </button>
      </div>
      {erro && (
        <p role="alert" className={cn("text-sm", !compacto && "md:col-span-2", claro ? "text-dourado" : "text-red-700")}>
          {erro}
        </p>
      )}
    </form>
  );
}
