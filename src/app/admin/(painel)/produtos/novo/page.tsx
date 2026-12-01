import { redirect } from "next/navigation";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { TIPOS, type Tipo } from "@/lib/site";
import type { Categoria, Opcao } from "@/lib/types";
import { FormProduto } from "../FormProduto";

export const metadata = { title: "Novo produto" };

export default async function NovoProduto({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const { sb } = await exigirAdmin();
  const tipo = (await searchParams).tipo as Tipo;
  if (!TIPOS[tipo]) redirect("/admin/produtos?tipo=movel");
  const [{ data: cats }, { data: opcoes }] = await Promise.all([
    sb.from("categorias").select("*").eq("tipo", tipo).order("ordem"),
    sb.from("opcoes").select("*").order("grupo").order("ordem"),
  ]);
  return (
    <>
      <CabecalhoAdmin
        titulo={`Novo: ${TIPOS[tipo].nome.toLowerCase()}`}
        voltar={{ href: `/admin/produtos?tipo=${tipo}`, nome: TIPOS[tipo].plural }}
      />
      <FormProduto tipo={tipo} categorias={(cats as Categoria[]) ?? []} opcoes={(opcoes as Opcao[]) ?? []} marcadas={[]} />
    </>
  );
}
