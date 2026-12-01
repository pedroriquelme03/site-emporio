import "server-only";
import { redirect } from "next/navigation";
import { supabaseConfigurado } from "./supabase/config";
import { supabaseServidor } from "./supabase/server";

export type Papel = "admin" | "editor";

/** Garante que há alguém da equipe logado. Redireciona para o login se não houver. */
export async function exigirEquipe() {
  if (!supabaseConfigurado) redirect("/admin/login?erro=config");
  const sb = await supabaseServidor();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: membro } = await sb.from("admins").select("papel, nome, email").eq("user_id", user.id).maybeSingle();
  if (!membro) redirect("/admin/login?erro=sem-acesso");
  return { sb, user, papel: membro.papel as Papel, nome: (membro.nome as string | null) ?? user.email ?? "" };
}

/** Só admin (o editor fica restrito ao blog). */
export async function exigirAdmin() {
  const ctx = await exigirEquipe();
  if (ctx.papel !== "admin") redirect("/admin/blog");
  return ctx;
}
