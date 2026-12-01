// SUPABASE_URL e SUPABASE_ANON_KEY são lidas no next.config.ts e repassadas ao navegador
// como NEXT_PUBLIC_*. As duas formas funcionam no .env.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY ?? "";
export const supabaseConfigurado = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
