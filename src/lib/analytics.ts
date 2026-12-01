"use client";

import { track as vercelTrack } from "@vercel/analytics";

type Evento = "lead_submit" | "whatsapp_click";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** Registra um evento no Vercel Analytics e, se configurado, no Google Analytics 4. */
export function registrar(evento: Evento, dados: Record<string, string | undefined> = {}) {
  const limpos = Object.fromEntries(Object.entries(dados).filter(([, v]) => v)) as Record<string, string>;
  try {
    vercelTrack(evento, limpos);
  } catch {}
  try {
    window.gtag?.("event", evento, limpos);
  } catch {}
}
