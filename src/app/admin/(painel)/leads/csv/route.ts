import { NextResponse, type NextRequest } from "next/server";
import { supabaseServidor } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const sb = await supabaseServidor();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/admin/login", req.url));

  const f = Object.fromEntries(req.nextUrl.searchParams);
  let q = sb.from("leads").select("*").order("criado_em", { ascending: false }).limit(5000);
  if (f.status) q = q.eq("status", f.status);
  if (f.categoria) q = q.eq("categoria", f.categoria);
  if (f.de) q = q.gte("criado_em", f.de);
  if (f.ate) q = q.lte("criado_em", `${f.ate}T23:59:59`);
  const { data, error } = await q;
  if (error) return new NextResponse("Sem permissão", { status: 403 });

  const colunas = ["criado_em", "nome", "whatsapp", "categoria", "modelo", "necessidade", "status", "observacoes", "pagina", "origem"];
  const esc = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // evita fórmula no Excel
    return `"${s.replace(/"/g, '""')}"`;
  };
  const linhas = (data ?? []).map((l: Record<string, unknown>) =>
    colunas
      .map((c) => (c === "criado_em" ? esc(new Date(l[c] as string).toLocaleString("pt-BR")) : esc(l[c])))
      .join(";"),
  );
  const csv = "﻿" + [colunas.join(";"), ...linhas].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
