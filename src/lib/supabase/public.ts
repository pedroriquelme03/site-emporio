import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabaseConfigurado } from "./config";

let cliente: SupabaseClient | null = null;

/**
 * Cliente sem sessão, para ler o conteúdo público.
 * Não usa cookies, então as páginas continuam estáticas (ISR).
 */
export function supabasePublico(): SupabaseClient | null {
  if (!supabaseConfigurado) return null;
  cliente ??= createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cliente;
}
