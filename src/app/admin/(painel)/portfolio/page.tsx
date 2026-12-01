import Image from "next/image";
import Link from "next/link";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import type { Projeto } from "@/lib/types";

export const metadata = { title: "Portfólio" };

export default async function ListaPortfolio() {
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("portfolio").select("*").order("ordem").order("criado_em", { ascending: false });
  const lista = (data as Projeto[]) ?? [];
  return (
    <>
      <CabecalhoAdmin titulo="Portfólio" texto="Projetos executados, com galeria de fotos.">
        <Link href="/admin/portfolio/novo" className="btn-preto px-5 py-2.5">
          + Novo projeto
        </Link>
      </CabecalhoAdmin>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((p) => (
          <li key={p.id} className="bg-branco">
            <Link href={`/admin/portfolio/${p.id}`} className="block">
              <div className="relative aspect-[4/3] bg-gelo">{p.capa_url && <Image src={p.capa_url} alt="" fill sizes="320px" className="object-cover" />}</div>
              <div className="p-4">
                <p className="font-medium">{p.titulo}</p>
                <p className="text-xs text-cinza">{[p.local, p.publicado ? "Publicado" : "Rascunho"].filter(Boolean).join(" · ")}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {!lista.length && <p className="bg-branco p-8 text-center text-cinza">Nenhum projeto cadastrado.</p>}
    </>
  );
}
