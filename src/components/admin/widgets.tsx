"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, GripVertical, ImagePlus, Loader2, Trash2, X } from "lucide-react";
import type { Foto } from "@/lib/types";
import { cn } from "@/lib/utils";
import { enviarFotos, type Enviada } from "./imagem";

/** Campo de uma imagem só (capa do post, foto do serviço). Gera um input hidden com a URL. */
export function CampoImagem({
  nome,
  valorInicial,
  pasta,
  rotulo = "Imagem",
  proporcao = "aspect-[4/3]",
}: {
  nome: string;
  valorInicial?: string | null;
  pasta: string;
  rotulo?: string;
  proporcao?: string;
}) {
  const [url, setUrl] = useState(valorInicial ?? "");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function escolher(files: FileList | null) {
    if (!files?.length) return;
    setErro("");
    setEnviando(true);
    try {
      const [f] = await enviarFotos([files[0]], pasta);
      setUrl(f.url);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <p className="rotulo">{rotulo}</p>
      <input type="hidden" name={nome} value={url} />
      <div className={cn("relative w-full max-w-sm overflow-hidden border border-linha bg-gelo", proporcao)}>
        {url ? (
          <Image src={url} alt="" fill sizes="384px" className="object-cover" />
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="absolute inset-0 grid place-items-center text-cinza hover:text-preto">
            <span className="flex flex-col items-center gap-2 text-sm">
              <ImagePlus className="size-6" /> Enviar imagem
            </span>
          </button>
        )}
        {enviando && (
          <div className="absolute inset-0 grid place-items-center bg-branco/70">
            <Loader2 className="size-6 animate-spin" />
          </div>
        )}
      </div>
      <div className="mt-2 flex gap-4 text-sm">
        <button type="button" onClick={() => input.current?.click()} className="underline">
          {url ? "Trocar" : "Escolher arquivo"}
        </button>
        {url && (
          <button type="button" onClick={() => setUrl("")} className="text-red-700 underline">
            Remover
          </button>
        )}
      </div>
      {erro && <p className="mt-2 text-sm text-red-700">{erro}</p>}
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => escolher(e.target.files)} />
    </div>
  );
}

/**
 * Galeria editável: enviar várias fotos de uma vez, arrastar para reordenar,
 * tipo (produto/ambientado), descrição obrigatória, legenda e tecido utilizado.
 */
export function GerenciadorFotos({
  fotos,
  pasta,
  nomePadrao,
  comTecido = false,
  comTipo = true,
  onAdicionar,
  onAtualizar,
  onReordenar,
  onExcluir,
}: {
  fotos: Foto[];
  pasta: string;
  nomePadrao: string;
  comTecido?: boolean;
  comTipo?: boolean;
  onAdicionar: (fotos: Enviada[], tipo: Foto["tipo"]) => Promise<void>;
  onAtualizar: (id: string, campos: Partial<Pick<Foto, "alt" | "legenda" | "tecido_utilizado" | "tipo">>) => Promise<void>;
  onReordenar: (ids: string[]) => Promise<void>;
  onExcluir: (id: string) => Promise<void>;
}) {
  const [progresso, setProgresso] = useState<string>("");
  const [erro, setErro] = useState("");
  const [pendente, startTransition] = useTransition();
  const [ordem, setOrdem] = useState<string[] | null>(null);
  const [arrastando, setArrastando] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const tipoRef = useRef<Foto["tipo"]>("produto");

  const lista = ordem ? ordem.map((id) => fotos.find((f) => f.id === id)).filter((f): f is Foto => Boolean(f)) : fotos;
  const semAlt = lista.filter((f) => !f.alt.trim()).length;

  async function escolher(files: FileList | null) {
    if (!files?.length) return;
    setErro("");
    try {
      const enviadas = await enviarFotos(Array.from(files), pasta, (i, t) => setProgresso(`Enviando ${i} de ${t}…`));
      setProgresso("Salvando…");
      await onAdicionar(enviadas, tipoRef.current);
      setOrdem(null);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setProgresso("");
      if (input.current) input.current.value = "";
    }
  }

  const salvarOrdem = (ids: string[]) => {
    setOrdem(ids);
    startTransition(() => onReordenar(ids));
  };
  const mover = (i: number, d: number) => {
    const ids = lista.map((m) => m.id);
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    salvarOrdem(ids);
  };
  const soltar = (alvo: string) => {
    if (!arrastando || arrastando === alvo) return;
    const ids = lista.map((m) => m.id).filter((id) => id !== arrastando);
    ids.splice(ids.indexOf(alvo), 0, arrastando);
    setArrastando(null);
    salvarOrdem(ids);
  };
  const enviar = (tipo: Foto["tipo"]) => {
    tipoRef.current = tipo;
    input.current?.click();
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => enviar("ambientado")} className="btn-preto px-5 py-2.5" disabled={Boolean(progresso)}>
          {progresso ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} {comTipo ? "Enviar fotos no ambiente" : "Enviar fotos"}
        </button>
        {comTipo && (
          <button type="button" onClick={() => enviar("produto")} className="btn-contorno px-5 py-2.5" disabled={Boolean(progresso)}>
            <ImagePlus className="size-4" /> Enviar fotos do produto
          </button>
        )}
        {progresso && <span className="self-center text-sm text-cinza">{progresso}</span>}
      </div>
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => escolher(e.target.files)} />
      {erro && <p className="mt-3 text-sm text-red-700">{erro}</p>}
      <p className="mt-3 text-xs text-cinza">
        Pode escolher várias fotos de uma vez. Elas são reduzidas e convertidas para WebP antes de enviar. Arraste para mudar a ordem: a
        primeira foto no ambiente vira a capa.
      </p>
      {semAlt > 0 && (
        <p className="mt-3 flex items-center gap-2 text-sm text-red-700">
          <AlertTriangle className="size-4" /> {semAlt} foto(s) sem descrição. A descrição é obrigatória (ajuda o Google e quem usa leitor de tela).
        </p>
      )}

      <ul className={cn("mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3", pendente && "opacity-60")}>
        {lista.map((m, i) => (
          <li
            key={m.id}
            draggable
            onDragStart={() => setArrastando(m.id)}
            onDragEnd={() => setArrastando(null)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => soltar(m.id)}
            className={cn("border bg-branco", arrastando === m.id ? "border-dourado opacity-50" : "border-linha")}
          >
            <div className="relative aspect-[4/3] cursor-grab bg-gelo active:cursor-grabbing">
              <Image src={m.url} alt="" fill sizes="320px" className="object-cover" draggable={false} />
              <span className="absolute left-2 top-2 flex items-center gap-1 bg-preto/80 px-2 py-1 text-[10px] uppercase tracking-wider text-branco">
                <GripVertical className="size-3" /> {i + 1}
              </span>
              {comTipo && (
                <span className={cn("absolute right-2 top-2 px-2 py-1 text-[10px] uppercase tracking-wider", m.tipo === "ambientado" ? "bg-dourado text-preto" : "bg-branco text-preto")}>
                  {m.tipo === "ambientado" ? "No ambiente" : "Produto"}
                </span>
              )}
            </div>
            <div className="space-y-2 p-3">
              <label className="block">
                <span className="text-[11px] text-cinza">Descrição da foto (obrigatória)</span>
                <input
                  className={cn("campo py-2 text-sm", !m.alt.trim() && "border-red-700")}
                  defaultValue={m.alt}
                  placeholder={`Ex.: ${nomePadrao} na sala de estar`}
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    if (!v) return setErro("A descrição da foto não pode ficar vazia.");
                    if (v !== m.alt) startTransition(() => onAtualizar(m.id, { alt: v }));
                  }}
                />
              </label>
              <input
                className="campo py-2 text-sm"
                defaultValue={m.legenda ?? ""}
                placeholder="Legenda (opcional)"
                onBlur={(e) => e.target.value !== (m.legenda ?? "") && startTransition(() => onAtualizar(m.id, { legenda: e.target.value || null }))}
              />
              {comTecido && (
                <input
                  className="campo py-2 text-sm"
                  defaultValue={m.tecido_utilizado ?? ""}
                  placeholder="Tecido utilizado (ex.: Blackout)"
                  onBlur={(e) =>
                    e.target.value !== (m.tecido_utilizado ?? "") && startTransition(() => onAtualizar(m.id, { tecido_utilizado: e.target.value || null }))
                  }
                />
              )}
              {comTipo && (
                <select
                  className="campo py-2 text-sm"
                  defaultValue={m.tipo}
                  onChange={(e) => startTransition(() => onAtualizar(m.id, { tipo: e.target.value as Foto["tipo"] }))}
                  aria-label="Tipo de foto"
                >
                  <option value="ambientado">No ambiente (instalada)</option>
                  <option value="produto">Produto (detalhe)</option>
                </select>
              )}
              <div className="flex items-center justify-between pt-1">
                <div className="flex gap-1">
                  <button type="button" onClick={() => mover(i, -1)} className="p-1.5 text-cinza hover:text-preto" aria-label="Mover para antes">
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" onClick={() => mover(i, 1)} className="p-1.5 text-cinza hover:text-preto" aria-label="Mover para depois">
                    <ArrowDown className="size-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => confirm("Excluir esta foto?") && startTransition(() => onExcluir(m.id))}
                  className="flex items-center gap-1 p-1.5 text-sm text-red-700"
                >
                  <Trash2 className="size-4" /> Excluir
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Botão que pede confirmação antes de rodar uma ação do servidor. */
export function BotaoConfirmar({
  acao,
  pergunta,
  children,
  className,
}: {
  acao: () => Promise<void>;
  pergunta: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [pendente, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pendente}
      onClick={() => confirm(pergunta) && startTransition(() => acao())}
      className={cn("inline-flex items-center gap-2 text-sm text-red-700 underline disabled:opacity-50", className)}
    >
      {pendente ? <Loader2 className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

/** Botão de ação rápida (sem confirmação), ex.: "Marcar como vendido". */
export function BotaoAcao({ acao, children, className }: { acao: () => Promise<void>; children: React.ReactNode; className?: string }) {
  const [pendente, startTransition] = useTransition();
  return (
    <button type="button" disabled={pendente} onClick={() => startTransition(() => acao())} className={cn("inline-flex items-center gap-2 disabled:opacity-50", className)}>
      {pendente && <Loader2 className="size-3.5 animate-spin" />}
      {children}
    </button>
  );
}

/** Select que salva ao mudar (status do lead...). */
export function SelectAoVivo({
  valor,
  opcoes,
  onMudar,
  className,
  rotulo,
}: {
  valor: string;
  opcoes: { valor: string; nome: string }[];
  onMudar: (v: string) => Promise<void>;
  className?: string;
  rotulo: string;
}) {
  const [v, setV] = useState(valor);
  const [pendente, startTransition] = useTransition();
  return (
    <select
      value={v}
      disabled={pendente}
      aria-label={rotulo}
      onChange={(e) => {
        setV(e.target.value);
        startTransition(() => onMudar(e.target.value));
      }}
      className={cn("campo w-auto py-1.5 text-sm", pendente && "opacity-50", className)}
    >
      {opcoes.map((o) => (
        <option key={o.valor} value={o.valor}>
          {o.nome}
        </option>
      ))}
    </select>
  );
}

export function Aviso({ children, tipo = "ok" }: { children: React.ReactNode; tipo?: "ok" | "info" }) {
  const [visivel, setVisivel] = useState(true);
  if (!visivel) return null;
  return (
    <div className={cn("mb-6 flex items-start justify-between gap-4 px-4 py-3 text-sm", tipo === "ok" ? "bg-preto text-branco" : "border border-linha bg-branco")}>
      <div>{children}</div>
      <button type="button" onClick={() => setVisivel(false)} aria-label="Fechar">
        <X className="size-4" />
      </button>
    </div>
  );
}
