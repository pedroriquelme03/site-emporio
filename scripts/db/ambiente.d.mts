import type { PGlite, Transaction } from "@electric-sql/pglite";
export function criarBanco(opcoes?: { seed?: boolean; demo?: boolean }): Promise<PGlite>;
export function como<T>(db: PGlite, papel: "anon" | "authenticated", fn: (tx: Transaction) => Promise<T>, userId?: string | null): Promise<T>;
