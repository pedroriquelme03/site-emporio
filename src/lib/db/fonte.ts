import "server-only";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { supabasePublico } from "@/lib/supabase/public";

/**
 * Leitura do conteúdo público, como visitante (anon).
 * - Com o Supabase configurado: consulta o Supabase.
 * - Em desenvolvimento sem Supabase: um Postgres em memória com as mesmas migrations,
 *   o seed e fotos de teste (modo demonstração). As regras de RLS valem igual.
 * - Em produção sem Supabase: tudo vazio (o site abre, só sem catálogo).
 */

export type Consulta = {
  colunas?: string[];
  eq?: Record<string, string | number | boolean>;
  em?: Record<string, (string | number)[]>;
  ordem?: { coluna: string; asc?: boolean }[];
  limite?: number;
};

export interface Fonte {
  ler<T>(tabela: string, c?: Consulta): Promise<T[]>;
  rpc<T>(nome: string, args: Record<string, unknown>): Promise<T>;
}

export const modoDemo =
  !supabaseConfigurado && (process.env.NODE_ENV === "development" || process.env.DADOS_DEMO === "1");

const fonteSupabase: Fonte = {
  async ler<T>(tabela: string, c: Consulta = {}) {
    const sb = supabasePublico();
    if (!sb) return [];
    let q = sb.from(tabela).select(c.colunas?.join(",") ?? "*");
    for (const [k, v] of Object.entries(c.eq ?? {})) q = q.eq(k, v);
    for (const [k, v] of Object.entries(c.em ?? {})) q = q.in(k, v);
    for (const o of c.ordem ?? []) q = q.order(o.coluna, { ascending: o.asc ?? true });
    if (c.limite) q = q.limit(c.limite);
    const { data, error } = await q;
    if (error) console.error(`[dados] ${tabela}:`, error.message);
    return (data as T[] | null) ?? [];
  },
  async rpc<T>(nome: string, args: Record<string, unknown>) {
    const sb = supabasePublico();
    if (!sb) throw new Error("Supabase não configurado");
    const { data, error } = await sb.rpc(nome, args);
    if (error) throw new Error(error.message);
    return data as T;
  },
};

const fonteVazia: Fonte = {
  ler: async () => [],
  rpc: async () => {
    throw new Error("Supabase não configurado");
  },
};

export function fonte(): Fonte {
  if (supabaseConfigurado) return fonteSupabase;
  if (modoDemo) return fonteDemo;
  return fonteVazia;
}

// ---------------------------------------------------------------------
// Modo demonstração
// ---------------------------------------------------------------------
const ident = (s: string) => {
  if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw new Error(`Identificador inválido: ${s}`);
  return `"${s}"`;
};

type BancoDemo = Awaited<ReturnType<typeof import("../../../scripts/db/ambiente.mjs").criarBanco>>;
const g = globalThis as unknown as { __bancoDemo?: Promise<{ db: BancoDemo; como: typeof import("../../../scripts/db/ambiente.mjs").como }> };

function bancoDemo() {
  g.__bancoDemo ??= (async () => {
    const m = await import("../../../scripts/db/ambiente.mjs");
    const db = await m.criarBanco({ seed: true, demo: true });
    console.log("[dados] Modo demonstração: Postgres em memória com o seed e fotos de teste.");
    return { db, como: m.como };
  })();
  return g.__bancoDemo;
}

const fonteDemo: Fonte = {
  async ler<T>(tabela: string, c: Consulta = {}) {
    const { db, como } = await bancoDemo();
    const params: unknown[] = [];
    const onde: string[] = [];
    for (const [k, v] of Object.entries(c.eq ?? {})) {
      params.push(v);
      onde.push(`${ident(k)} = $${params.length}`);
    }
    for (const [k, v] of Object.entries(c.em ?? {})) {
      if (!v.length) return [];
      params.push(v);
      onde.push(`${ident(k)}::text = any($${params.length}::text[])`);
    }
    const sql = [
      `select ${c.colunas?.map(ident).join(", ") ?? "*"} from public.${ident(tabela)}`,
      onde.length ? `where ${onde.join(" and ")}` : "",
      c.ordem?.length ? `order by ${c.ordem.map((o) => `${ident(o.coluna)} ${o.asc === false ? "desc" : "asc"}`).join(", ")}` : "",
      c.limite ? `limit ${Math.floor(c.limite)}` : "",
    ].join(" ");
    const r = await como(db, "anon", (tx) => tx.query(sql, params));
    // O supabase-js devolve datas como texto ISO; o PGlite, como Date.
    return r.rows.map((linha) =>
      Object.fromEntries(Object.entries(linha as object).map(([k, v]) => [k, v instanceof Date ? v.toISOString() : v])),
    ) as T[];
  },
  async rpc<T>(nome: string, args: Record<string, unknown>) {
    const { db, como } = await bancoDemo();
    const chaves = Object.keys(args);
    const sql = `select public.${ident(nome)}(${chaves.map((k, i) => `${ident(k)} => $${i + 1}`).join(", ")}) as r`;
    const r = await como(db, "anon", (tx) => tx.query<{ r: T }>(sql, Object.values(args)));
    return r.rows[0]?.r as T;
  },
};
