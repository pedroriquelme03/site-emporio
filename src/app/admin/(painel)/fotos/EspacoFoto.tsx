"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { enviarFotos } from "@/components/admin/imagem";
import { trocarFotoSite } from "../acoes";

/** Um espaço de foto do site (ateliê, loja...). Enviar substitui a foto atual. */
export function EspacoFoto({ chave, nome, onde, atual }: { chave: string; nome: string; onde: string; atual?: { url: string; alt: string } }) {
  const [alt, setAlt] = useState(atual?.alt ?? "");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pendente, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  async function escolher(files: FileList | null) {
    if (!files?.length) return;
    if (!alt.trim()) {
      setErro("Escreva a descrição da foto antes de enviar.");
      if (input.current) input.current.value = "";
      return;
    }
    setErro("");
    setEnviando(true);
    try {
      const [f] = await enviarFotos([files[0]], "site");
      await trocarFotoSite(chave, { url: f.url, largura: f.largura, altura: f.altura, alt: alt.trim() });
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <li className="bg-branco">
      <div className="relative aspect-[4/3] bg-gelo">
        {atual ? (
          <Image src={atual.url} alt="" fill sizes="360px" className="object-cover" />
        ) : (
          <span className="absolute inset-3 grid place-items-center border border-dashed border-dourado text-xs uppercase tracking-wider text-cinza">Sem foto</span>
        )}
        {(enviando || pendente) && (
          <div className="absolute inset-0 grid place-items-center bg-branco/70">
            <Loader2 className="size-6 animate-spin" />
          </div>
        )}
      </div>
      <div className="space-y-2 p-4">
        <p className="font-medium">{nome}</p>
        <p className="text-xs text-cinza">{onde}</p>
        <input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Descrição da foto (obrigatória)" aria-label={`Descrição da foto: ${nome}`} className="campo py-2 text-sm" />
        <div className="flex gap-4 pt-1 text-sm">
          <button type="button" onClick={() => input.current?.click()} className="flex items-center gap-1.5 underline">
            <ImagePlus className="size-4" /> {atual ? "Trocar foto" : "Enviar foto"}
          </button>
          {atual && (
            <button type="button" onClick={() => confirm(`Remover a foto de "${nome}"?`) && startTransition(() => trocarFotoSite(chave, null))} className="text-red-700 underline">
              Remover
            </button>
          )}
        </div>
        {erro && <p className="text-sm text-red-700">{erro}</p>}
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => escolher(e.target.files)} />
    </li>
  );
}
