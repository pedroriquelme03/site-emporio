import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { supabasePublico } from "@/lib/supabase/public";

const txt = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Robô preencheu o campo escondido: finge sucesso e descarta.
  if (txt(corpo.empresa, 200)) return NextResponse.json({ ok: true });

  const nome = txt(corpo.nome, 120);
  const whatsapp = txt(corpo.whatsapp, 30).replace(/\D/g, "");
  if (nome.length < 2 || whatsapp.length < 10) {
    return NextResponse.json({ ok: false, erro: "dados incompletos" }, { status: 400 });
  }

  const sb = supabasePublico();
  if (!sb) return NextResponse.json({ ok: false, erro: "banco não configurado" }, { status: 503 });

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
      : null;

  const { error } = await sb.rpc("registrar_lead", {
    p_nome: nome,
    p_whatsapp: whatsapp,
    p_categoria: txt(corpo.categoria, 60) || null,
    p_modelo: txt(corpo.modelo, 160) || null,
    p_necessidade: txt(corpo.necessidade, 1500) || null,
    p_pagina: txt(corpo.pagina, 300) || null,
    p_origem: txt(corpo.origem, 80) || null,
    p_utm: utm && Object.keys(utm).length ? utm : null,
    p_ip_hash: ipHash,
  });

  if (error) {
    const status = error.message.includes("muitos envios") ? 429 : 500;
    if (status === 500) console.error("registrar_lead:", error.message);
    return NextResponse.json({ ok: false }, { status });
  }
  return NextResponse.json({ ok: true });
}
