"use server";

import { redirect } from "next/navigation";
import { exigirEquipe } from "@/lib/admin";

export async function sair() {
  const { sb } = await exigirEquipe();
  await sb.auth.signOut();
  redirect("/admin/login");
}
