"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { salvarObservacaoLead } from "../acoes";

/** Anotação da equipe e WhatsApp do cliente (o formulário não pede; a equipe anota ao responder). */
export function ObservacaoLead({ id, observacoes, whatsapp }: { id: string; observacoes: string | null; whatsapp: string | null }) {
  const [obs, setObs] = useState(observacoes ?? "");
  const [tel, setTel] = useState(whatsapp ?? "");
  const [salvo, setSalvo] = useState(true);
  const [pendente, startTransition] = useTransition();
  const salvar = () =>
    startTransition(async () => {
      await salvarObservacaoLead(id, obs || null, tel || null);
      setSalvo(true);
    });
  return (
    <div className="grid gap-2">
      <input
        value={tel}
        onChange={(e) => {
          setTel(e.target.value);
          setSalvo(false);
        }}
        inputMode="tel"
        placeholder="WhatsApp do cliente"
        aria-label="WhatsApp do cliente"
        className="campo py-1.5 text-sm"
      />
      <textarea
        value={obs}
        onChange={(e) => {
          setObs(e.target.value);
          setSalvo(false);
        }}
        rows={2}
        placeholder="Anotações da equipe"
        aria-label="Anotações da equipe"
        className="campo resize-y py-1.5 text-sm"
      />
      {!salvo && (
        <button type="button" onClick={salvar} disabled={pendente} className="btn-preto self-start px-4 py-1.5 text-[11px]">
          {pendente && <Loader2 className="size-3.5 animate-spin" />} Salvar
        </button>
      )}
    </div>
  );
}
