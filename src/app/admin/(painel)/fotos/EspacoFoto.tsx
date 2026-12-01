"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { enviarArquivos } from "@/components/admin/widgets";

export function EspacoFoto({
  espaco,
  atual,
  salvar,
  remover,
}: {
  espaco: { chave: string; nome: string; onde: string };
  atual: { url: string; alt: string | null } | null;
  salvar: (url: string, alt: string | null) => Promise<void>;
  remover: () => Promise<void>;
}) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [pendente, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState(atual?.alt ?? "");

  async function escolher(files: FileList | null) {
    if (!files?.length) return;
    setErro("");
    setEnviando(true);
    try {
      const [url] = await enviarArquivos([files[0]], "site");
      await salvar(url, alt || null);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="bg-branco">
      <button type="button" onClick={() => input.current?.click()} className="relative block aspect-[16/10] w-full bg-gelo">
        {atual ? (
          <Image src={atual.url} alt="" fill sizes="400px" className="object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-sm text-cinza">
            <span className="flex flex-col items-center gap-2">
              <ImagePlus className="size-6" /> Enviar foto
            </span>
          </span>
        )}
        {(enviando || pendente) && (
          <span className="absolute inset-0 grid place-items-center bg-branco/70">
            <Loader2 className="size-6 animate-spin" />
          </span>
        )}
      </button>
      <div className="space-y-2 p-4">
        <p className="font-medium">{espaco.nome}</p>
        <p className="text-xs text-cinza">{espaco.onde}</p>
        <input
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          onBlur={() => atual && alt !== (atual.alt ?? "") && startTransition(() => salvar(atual.url, alt || null))}
          placeholder="Descrição da foto (para o Google)"
          className="campo py-2 text-sm"
        />
        <div className="flex gap-4 text-sm">
          <button type="button" onClick={() => input.current?.click()} className="underline">
            {atual ? "Trocar" : "Enviar"}
          </button>
          {atual && (
            <button type="button" onClick={() => confirm("Remover esta foto?") && startTransition(() => remover())} className="text-red-700 underline">
              Remover
            </button>
          )}
        </div>
        {erro && <p className="text-sm text-red-700">{erro}</p>}
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => escolher(e.target.files)} />
    </div>
  );
}
