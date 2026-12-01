"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Mostra um aviso quando a pessoa chegou de um link de peça que já foi vendida (?vendido=1). */
export function AvisoVendido({ className }: { className?: string }) {
  const [ver, setVer] = useState(false);
  useEffect(() => setVer(new URLSearchParams(window.location.search).has("vendido")), []);
  if (!ver) return null;
  return (
    <p role="status" className={cn("mb-8 border-l-2 border-dourado bg-gelo px-5 py-4 text-sm", className)}>
      A peça que você procurava já foi vendida. Veja abaixo as que estão disponíveis ou peça uma parecida pelo orçamento.
    </p>
  );
}
