import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { BotaoAcao } from "@/components/admin/widgets";
import { exigirAdmin } from "@/lib/admin";
import { VITRINES } from "@/lib/site";
import { cn } from "@/lib/utils";
import { marcarVendido } from "../acoes";

export const metadata = { title: "Peças" };

type Vit = "moveis" | "decoracao" | "sob_medida";
type Props = { searchParams: Promise<{ vitrine?: string; status?: string }> };

export default async function Pecas({ searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const sp = await searchParams;
  const vitrine: Vit = sp.vitrine === "decoracao" || sp.vitrine === "sob_medida" ? sp.vitrine : "moveis";
  const verVendidas = sp.status === "vendido";
  const { data: cats } = await sb.from("categorias").select("id, slug");
  const idCat = (s: string) => cats?.find((c) => c.slug === s)?.id ?? "";

  let q = sb.from("pecas").select("*").order("ordem").order("nome");
  q = vitrine === "sob_medida" ? q.or(`tipo.eq.sob_medida,categoria_id.eq.${idCat("sob_medida")}`) : q.eq("categoria_id", idCat(vitrine)).eq("tipo", "pronta_entrega");
  q = q.eq("status", verVendidas ? "vendido" : "disponivel");
  const [{ data: pecas }, { data: fotos }] = await Promise.all([
    q,
    sb.from("fotos").select("entidade_id, url, ordem").eq("entidade_tipo", "peca").order("ordem"),
  ]);
  const capa = (id: string) => fotos?.find((f) => f.entidade_id === id)?.url;
  const v = VITRINES[vitrine];

  return (
    <>
      <CabecalhoAdmin titulo={v.nome} texto={vitrine === "sob_medida" ? "Seleção curada de modelos sob medida. O fornecedor nunca aparece no site." : "Peças à pronta entrega. Vendeu? Clique em “Marcar como vendido” e ela sai do site na hora."}>
        <Link href={`/admin/pecas/novo?vitrine=${vitrine}`} className="btn-preto px-5 py-2.5">
          <Plus className="size-4" /> Nova peça
        </Link>
      </CabecalhoAdmin>

      <div className="mb-4 flex gap-2 text-sm">
        {[
          ["", "Disponíveis"],
          ["vendido", "Vendidas"],
        ].map(([s, nome]) => (
          <Link
            key={s}
            href={`/admin/pecas?vitrine=${vitrine}${s ? `&status=${s}` : ""}`}
            className={cn("border px-4 py-1.5", (s === "vendido") === verVendidas ? "border-preto bg-preto text-branco" : "border-linha bg-branco")}
          >
            {nome}
          </Link>
        ))}
      </div>

      {!pecas?.length ? (
        <p className="bg-branco p-10 text-center text-cinza">{verVendidas ? "Nenhuma peça vendida." : "Nenhuma peça cadastrada."}</p>
      ) : (
        <ul className="grid gap-3">
          {pecas.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 bg-branco p-3">
              <Link href={`/admin/pecas/${p.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                <div className="relative size-16 shrink-0 bg-gelo">
                  {capa(p.id) && <Image src={capa(p.id)!} alt="" fill sizes="64px" className="object-cover" />}
                </div>
                <div className="min-w-0">
                  <p className="font-medium hover:underline">{p.nome}</p>
                  <p className="text-sm text-cinza">{[p.grupo, p.dimensoes, !p.ativo && "Oculta"].filter(Boolean).join(" · ")}</p>
                </div>
              </Link>
              {vitrine !== "sob_medida" && (
                <BotaoAcao
                  acao={marcarVendido.bind(null, p.id, !verVendidas)}
                  className={verVendidas ? "btn-contorno px-4 py-2 text-[11px]" : "btn-preto px-4 py-2 text-[11px]"}
                >
                  {verVendidas ? "Voltar para o site" : "Marcar como vendido"}
                </BotaoAcao>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
