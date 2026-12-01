import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

export type FiltrosLead = { status?: string; produto?: string; de?: string; ate?: string; busca?: string };

/** Mesmos filtros na lista e no CSV. */
export function filtrarLeads(sb: SupabaseClient<Database>, f: FiltrosLead) {
  let q = sb.from("leads").select("*").order("created_at", { ascending: false });
  if (f.status && ["novo", "respondido", "fechado"].includes(f.status)) q = q.eq("status", f.status as "novo");
  if (f.produto) q = q.eq("produto", f.produto);
  if (f.de) q = q.gte("created_at", f.de);
  if (f.ate) q = q.lte("created_at", `${f.ate}T23:59:59`);
  const busca = f.busca?.replace(/[%,()]/g, " ").trim();
  if (busca) q = q.or(`nome.ilike.%${busca}%,cidade.ilike.%${busca}%`);
  return q;
}
