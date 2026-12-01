// Banco Postgres em memória (PGlite) imitando o essencial do Supabase:
// papéis anon/authenticated, auth.uid(), auth.users e o schema storage.
// Aplica as migrations de supabase/migrations em ordem e, opcionalmente, o seed.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

// Caminhos a partir da raiz do projeto (onde rodam o npm test, os scripts e o next dev)
const RAIZ = join(process.cwd(), "supabase");
const DEMO = join(process.cwd(), "scripts", "db", "demo.sql");

const PREPARO_SUPABASE = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;

  -- Como no Supabase: tudo que for criado em public já nasce liberado para os papéis da API.
  -- As restrições ficam por conta do RLS (e dos revokes das migrations).
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;

  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant execute on function auth.uid() to anon, authenticated;

  create schema storage;
  grant usage on schema storage to anon, authenticated;
  create table storage.buckets (
    id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant all on storage.objects to anon, authenticated;
`;

export async function criarBanco({ seed = true, demo = false } = {}) {
  const db = new PGlite();
  await db.exec(PREPARO_SUPABASE);
  const migrations = readdirSync(join(RAIZ, "migrations")).filter((f) => f.endsWith(".sql")).sort();
  for (const arq of migrations) {
    try {
      await db.exec(readFileSync(join(RAIZ, "migrations", arq), "utf8"));
    } catch (e) {
      throw new Error(`Falha na migration ${arq}: ${e.message}`);
    }
  }
  if (seed) {
    const sql = readFileSync(join(RAIZ, "seed.sql"), "utf8");
    await db.exec(sql);
    await db.exec(sql); // o seed precisa poder rodar de novo sem duplicar
  }
  if (demo) await db.exec(readFileSync(DEMO, "utf8"));
  return db;
}

/** Roda uma função como visitante (anon) ou como um usuário logado. */
export async function como(db, papel, fn, userId = null) {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${papel}`);
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? ""]);
    return fn(tx);
  });
}
