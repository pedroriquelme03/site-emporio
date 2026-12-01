"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { supabaseNavegador } from "@/lib/supabase/browser";
import { cn, slugify } from "@/lib/utils";

/** Envia arquivos para o bucket "midia" e devolve as URLs públicas. */
export async function enviarArquivos(arquivos: File[], pasta: string) {
  const sb = supabaseNavegador();
  const urls: string[] = [];
  for (const arq of arquivos) {
    if (arq.size > 10 * 1024 * 1024) throw new Error(`"${arq.name}" passa de 10 MB.`);
    const ext = (arq.name.split(".").pop() || "jpg").toLowerCase();
    const nome = slugify(arq.name.replace(/\.[^.]+$/, "")) || "imagem";
    const caminho = `${pasta}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${nome}.${ext}`;
    const { error } = await sb.storage.from("midia").upload(caminho, arq, { cacheControl: "31536000", contentType: arq.type });
    if (error) throw new Error(`Falha ao enviar "${arq.name}": ${error.message}`);
    urls.push(sb.storage.from("midia").getPublicUrl(caminho).data.publicUrl);
  }
  return urls;
}

/** Campo de uma imagem só, para usar dentro de formulários (gera um input hidden). */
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
      const [u] = await enviarArquivos([files[0]], pasta);
      setUrl(u);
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

export type ImagemAdmin = { id: string; url: string; legenda: string | null; tecido?: string | null; ambientada?: boolean };

/** Galeria editável: enviar várias, legenda, tecido, foto ambientada, ordem e exclusão. */
export function GerenciadorImagens({
  imagens,
  pasta,
  comTecido = false,
  onAdicionar,
  onAtualizar,
  onReordenar,
  onExcluir,
}: {
  imagens: ImagemAdmin[];
  pasta: string;
  comTecido?: boolean;
  onAdicionar: (urls: string[], ambientada: boolean) => Promise<void>;
  onAtualizar: (id: string, campos: { legenda?: string | null; tecido?: string | null; ambientada?: boolean }) => Promise<void>;
  onReordenar: (ids: string[]) => Promise<void>;
  onExcluir: (id: string) => Promise<void>;
}) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [pendente, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const ambientadaRef = useRef(false);

  async function escolher(files: FileList | null) {
    if (!files?.length) return;
    setErro("");
    setEnviando(true);
    try {
      const urls = await enviarArquivos(Array.from(files), pasta);
      await onAdicionar(urls, ambientadaRef.current);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
      if (input.current) input.current.value = "";
    }
  }

  const mover = (i: number, d: number) => {
    const ids = imagens.map((m) => m.id);
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    startTransition(() => onReordenar(ids));
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            ambientadaRef.current = false;
            input.current?.click();
          }}
          className="btn-preto px-5 py-2.5"
          disabled={enviando}
        >
          {enviando ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} Enviar fotos
        </button>
        {comTecido && (
          <button
            type="button"
            onClick={() => {
              ambientadaRef.current = true;
              input.current?.click();
            }}
            className="btn-contorno px-5 py-2.5"
            disabled={enviando}
          >
            <ImagePlus className="size-4" /> Enviar fotos de ambientes
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => escolher(e.target.files)} />
      {erro && <p className="mt-3 text-sm text-red-700">{erro}</p>}
      <p className="mt-3 text-xs text-cinza">
        A primeira foto é a capa. Use fotos horizontais ou verticais de boa qualidade (até 10 MB cada).
        {comTecido && " Fotos de ambientes aparecem na seção “Instalados em projetos reais”."}
      </p>

      <ul className={cn("mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3", pendente && "opacity-60")}>
        {imagens.map((m, i) => (
          <li key={m.id} className="border border-linha bg-branco">
            <div className="relative aspect-[4/3] bg-gelo">
              <Image src={m.url} alt="" fill sizes="320px" className="object-cover" />
              {i === 0 && <span className="absolute left-2 top-2 bg-preto px-2 py-1 text-[10px] uppercase tracking-wider text-branco">Capa</span>}
            </div>
            <div className="space-y-2 p-3">
              <input
                className="campo py-2 text-sm"
                defaultValue={m.legenda ?? ""}
                placeholder="Legenda / texto alternativo"
                onBlur={(e) => e.target.value !== (m.legenda ?? "") && startTransition(() => onAtualizar(m.id, { legenda: e.target.value || null }))}
              />
              {comTecido && (
                <>
                  <input
                    className="campo py-2 text-sm"
                    defaultValue={m.tecido ?? ""}
                    placeholder="Tecido desta foto (ex.: Linho Areia)"
                    onBlur={(e) => e.target.value !== (m.tecido ?? "") && startTransition(() => onAtualizar(m.id, { tecido: e.target.value || null }))}
                  />
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      defaultChecked={m.ambientada}
                      onChange={(e) => startTransition(() => onAtualizar(m.id, { ambientada: e.target.checked }))}
                    />
                    Foto instalada em ambiente real
                  </label>
                </>
              )}
              <div className="flex items-center justify-between pt-1">
                <div className="flex gap-1">
                  <button type="button" onClick={() => mover(i, -1)} className="p-1.5 text-cinza hover:text-preto" aria-label="Mover para cima">
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" onClick={() => mover(i, 1)} className="p-1.5 text-cinza hover:text-preto" aria-label="Mover para baixo">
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

/** Select que salva ao mudar (status de lead, disponibilidade…). */
export function SelectAoVivo({
  valor,
  opcoes,
  onMudar,
  className,
}: {
  valor: string;
  opcoes: { valor: string; nome: string }[];
  onMudar: (v: string) => Promise<void>;
  className?: string;
}) {
  const [v, setV] = useState(valor);
  const [pendente, startTransition] = useTransition();
  return (
    <select
      value={v}
      disabled={pendente}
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
