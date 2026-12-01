import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { VITRINES } from "@/lib/site";

export const metadata = { title: "Modelos" };

type Props = { searchParams: Promise<{ categoria?: string }> };

export default async function Modelos({ searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const categoria = (await searchParams).categoria === "persianas" ? "persianas" : "cortinas";
  const { data: cat } = await sb.from("categorias").select("id").eq("slug", categoria).single();
  const [{ data: modelos }, { data: fotos }] = await Promise.all([
    sb.from("modelos").select("*").eq("categoria_id", cat?.id ?? "").order("ordem").order("nome"),
    sb.from("fotos").select("entidade_id, url, tipo, ordem").eq("entidade_tipo", "modelo").order("ordem"),
  ]);
  const capa = (id: string) => {
    const f = (fotos ?? []).filter((x) => x.entidade_id === id);
    return (f.find((x) => x.tipo === "ambientado") ?? f[0])?.url;
  };
  const qtd = (id: string) => (fotos ?? []).filter((x) => x.entidade_id === id).length;

  return (
    <>
      <CabecalhoAdmin titulo={VITRINES[categoria].nome} texto="Modelos que aparecem no site. Clique para editar fotos, tecidos e textos.">
        <Link href={`/admin/modelos/novo?categoria=${categoria}`} className="btn-preto px-5 py-2.5">
          <Plus className="size-4" /> Novo modelo
        </Link>
      </CabecalhoAdmin>
      {!modelos?.length ? (
        <p className="bg-branco p-10 text-center text-cinza">Nenhum modelo cadastrado.</p>
      ) : (
        <ul className="grid gap-3">
          {modelos.map((m) => (
            <li key={m.id}>
              <Link href={`/admin/modelos/${m.id}`} className="flex items-center gap-4 bg-branco p-3 hover:ring-1 hover:ring-preto">
                <div className="relative size-16 shrink-0 bg-gelo">
                  {capa(m.id) && <Image src={capa(m.id)!} alt="" fill sizes="64px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{m.nome}</p>
                  <p className="text-sm text-cinza">
                    {qtd(m.id)} foto(s){m.destaque ? " · Destaque" : ""}
                  </p>
                </div>
                <span className={m.ativo ? "text-xs text-green-700" : "text-xs text-cinza"}>{m.ativo ? "No site" : "Oculto"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
