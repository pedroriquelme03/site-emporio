"use client";

import { useState, useTransition } from "react";

export function ObservacaoLead({
  valor,
  salvar,
}: {
  valor: string | null;
  salvar: (campos: { observacoes: string | null }) => Promise<void>;
}) {
  const [aberto, setAberto] = useState(Boolean(valor));
  const [pendente, startTransition] = useTransition();
  if (!aberto)
    return (
      <button type="button" onClick={() => setAberto(true)} className="mt-2 text-xs underline">
        + Anotação
      </button>
    );
  return (
    <textarea
      defaultValue={valor ?? ""}
      rows={2}
      placeholder="Anotação interna (salva ao sair do campo)"
      className={`campo mt-2 py-2 text-sm ${pendente ? "opacity-50" : ""}`}
      onBlur={(e) => e.target.value !== (valor ?? "") && startTransition(() => salvar({ observacoes: e.target.value || null }))}
    />
  );
}
