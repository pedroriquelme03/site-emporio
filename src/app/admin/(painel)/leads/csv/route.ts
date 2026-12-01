import { NextResponse, type NextRequest } from "next/server";
import { supabaseServidor } from "@/lib/supabase/server";
import { filtrarLeads } from "../filtro";

/** Exporta os leads (com os filtros da tela) em CSV para o Excel (separador ;). */
export async function GET(req: NextRequest) {
  const sb = await supabaseServidor();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/admin/login", req.url));

  const { data, error } = await filtrarLeads(sb, Object.fromEntries(req.nextUrl.searchParams)).limit(10000);
  if (error) return new NextResponse("Sem permissão", { status: 403 });

  const colunas = [
    ["created_at", "Data"],
    ["nome", "Nome"],
    ["cidade", "Cidade"],
    ["produto", "Produto"],
    ["modelo", "Modelo / necessidade"],
    ["medidas", "Medidas"],
    ["whatsapp", "WhatsApp"],
    ["status", "Status"],
    ["enviou_whatsapp", "Seguiu para o WhatsApp"],
    ["observacoes", "Anotações"],
    ["origem_pagina", "Página"],
  ] as const;
  const esc = (v: unknown) => {
    let s = v == null ? "" : typeof v === "boolean" ? (v ? "sim" : "não") : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // evita fórmula no Excel
    return `"${s.replace(/"/g, '""')}"`;
  };
  const linhas = (data ?? []).map((l) =>
    colunas.map(([c]) => (c === "created_at" ? esc(new Date(l.created_at).toLocaleString("pt-BR")) : esc(l[c]))).join(";"),
  );
  const csv = "﻿" + [colunas.map(([, n]) => n).join(";"), ...linhas].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
