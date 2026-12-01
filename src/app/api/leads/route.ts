import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { fonte } from "@/lib/db/fonte";

const txt = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Recebe o formulário de orçamento e grava o lead (antes de abrir o WhatsApp). */
export async function POST(req: NextRequest) {
  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Robô preencheu o campo escondido: finge sucesso e descarta.
  if (txt(corpo.site, 200)) return NextResponse.json({ ok: true, id: null });

  const nome = txt(corpo.nome, 120);
  const cidade = txt(corpo.cidade, 120);
  if (nome.length < 2 || cidade.length < 2) {
    return NextResponse.json({ ok: false, erro: "dados incompletos" }, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  const ipHash = ip ? createHash("sha256").update(`emporio:${ip}`).digest("hex").slice(0, 32) : null;

  const utm =
    corpo.utm && typeof corpo.utm === "object"
      ? Object.fromEntries(
          Object.entries(corpo.utm as Record<string, unknown>)
            .filter(([k]) => /^utm_[a-z]+$/.test(k))
            .slice(0, 6)
            .map(([k, v]) => [k, txt(v, 120)]),
        )
      : {};

  try {
    const id = await fonte().rpc<string>("registrar_lead", {
      p_nome: nome,
      p_produto: txt(corpo.produto, 60) || null,
      p_modelo: txt(corpo.modelo, 160) || null,
      p_necessidade: txt(corpo.necessidade, 500) || null,
      p_medidas: txt(corpo.medidas, 300) || null,
      p_cidade: cidade,
      p_origem_pagina: txt(corpo.origem_pagina, 300) || null,
      p_user_agent: (req.headers.get("user-agent") ?? "").slice(0, 300) || null,
      p_utm: Object.keys(utm).length ? utm : null,
      p_ip_hash: ipHash,
    });
    return NextResponse.json({ ok: true, id });
  } catch (e) {
    const msg = (e as Error).message;
    if (msg.includes("muitos envios")) return NextResponse.json({ ok: false, erro: "muitos envios" }, { status: 429 });
    console.error("registrar_lead:", msg);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
