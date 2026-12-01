// Gera src/lib/database.types.ts no formato do `supabase gen types typescript`,
// lendo o schema das migrations aplicadas num Postgres em memória.
// Uso: npm run db:tipos
// (Com o Supabase CLI e um projeto no ar, `supabase gen types typescript --linked` gera o mesmo arquivo.)
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { criarBanco } from "../tests/db/ambiente.mjs";

const TIPOS = {
  uuid: "string", text: "string", "character varying": "string", "timestamp with time zone": "string",
  date: "string", integer: "number", bigint: "number", smallint: "number", numeric: "number",
  boolean: "boolean", jsonb: "Json", json: "Json", ARRAY: "string[]",
};

const db = await criarBanco({ seed: false });
const { rows: colunas } = await db.query(`
  select c.table_name, c.column_name, c.data_type, c.is_nullable, c.column_default, t.table_type
  from information_schema.columns c
  join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
  where c.table_schema = 'public'
  order by c.table_name, c.ordinal_position
`);
const { rows: funcoes } = await db.query(`
  select p.proname as nome, pg_get_function_arguments(p.oid) as args, pg_get_function_result(p.oid) as retorno
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname in ('registrar_lead', 'marcar_lead_whatsapp', 'is_admin', 'is_equipe')
  order by p.proname
`);
await db.close();

const porTabela = new Map();
for (const c of colunas) {
  if (!porTabela.has(c.table_name)) porTabela.set(c.table_name, { view: c.table_type === "VIEW", cols: [] });
  porTabela.get(c.table_name).cols.push(c);
}

const tsTipo = (c) => (TIPOS[c.data_type] ?? "unknown") + (c.is_nullable === "YES" ? " | null" : "");
const bloco = (nome, { view, cols }) => {
  const row = cols.map((c) => `          ${c.column_name}: ${tsTipo(c)}`).join("\n");
  const opcional = (c) => c.is_nullable === "YES" || c.column_default !== null;
  const ins = cols.map((c) => `          ${c.column_name}${opcional(c) ? "?" : ""}: ${tsTipo(c)}`).join("\n");
  const upd = cols.map((c) => `          ${c.column_name}?: ${tsTipo(c)}`).join("\n");
  if (view) return `      ${nome}: {\n        Row: {\n${row}\n        }\n        Relationships: []\n      }`;
  return `      ${nome}: {\n        Row: {\n${row}\n        }\n        Insert: {\n${ins}\n        }\n        Update: {\n${upd}\n        }\n        Relationships: []\n      }`;
};

const tabelas = [...porTabela].filter(([, t]) => !t.view).map(([n, t]) => bloco(n, t)).join("\n");
const views = [...porTabela].filter(([, t]) => t.view).map(([n, t]) => bloco(n, t)).join("\n");

const pgParaTs = (t) => {
  const base = t.trim().split(" ").slice(1).join(" ") || t;
  return TIPOS[base] ?? (base === "void" ? "undefined" : "unknown");
};
const fns = funcoes
  .map((f) => {
    const args = f.args
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean)
      .map((a) => `          ${a.split(" ")[0]}: ${pgParaTs(a)}`)
      .join("\n");
    const ret = TIPOS[f.retorno] ?? (f.retorno === "void" ? "undefined" : "unknown");
    return `      ${f.nome}: {\n        Args: ${args ? `{\n${args}\n        }` : "Record<PropertyKey, never>"}\n        Returns: ${ret}\n      }`;
  })
  .join("\n");

const saida = `// Gerado por scripts/gerar-tipos.mjs a partir de supabase/migrations. Não edite à mão.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
${tabelas}
    }
    Views: {
${views}
    }
    Functions: {
${fns}
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

type Publico = Database["public"]
export type Tabela<T extends keyof Publico["Tables"]> = Publico["Tables"][T]["Row"]
export type NovaLinha<T extends keyof Publico["Tables"]> = Publico["Tables"][T]["Insert"]
export type Visao<T extends keyof Publico["Views"]> = Publico["Views"][T]["Row"]
`;

const destino = join(import.meta.dirname, "..", "src", "lib", "database.types.ts");
writeFileSync(destino, saida);
console.log(`Tipos gerados em ${destino} (${porTabela.size} tabelas/views, ${funcoes.length} funções).`);
