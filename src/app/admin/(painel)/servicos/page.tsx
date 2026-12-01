import Link from "next/link";
import { Aviso } from "@/components/admin/widgets";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import type { Servico } from "@/lib/types";

export const metadata = { title: "Serviços" };

export default async function Servicos({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { sb } = await exigirAdmin();
  const { ok } = await searchParams;
  const { data } = await sb.from("servicos").select("*").order("ordem");
  const lista = (data as Servico[]) ?? [];
  return (
    <>
      <CabecalhoAdmin titulo="Serviços" texto="Lavagem, higienização, manutenção, instalação e outros serviços da loja.">
        <Link href="/admin/servicos/novo" className="btn-preto px-5 py-2.5">
          + Novo serviço
        </Link>
      </CabecalhoAdmin>
      {ok && <Aviso>Serviço salvo.</Aviso>}
      <ul className="divide-y divide-linha bg-branco">
        {lista.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-4 p-4">
            <div>
              <Link href={`/admin/servicos/${s.id}`} className="font-medium hover:underline">
                {s.nome}
              </Link>
              <p className="text-xs text-cinza">
                Ordem {s.ordem} · {s.ativo ? "No site" : "Oculto"}
              </p>
            </div>
            <Link href={`/admin/servicos/${s.id}`} className="text-sm underline">
              Editar
            </Link>
          </li>
        ))}
        {!lista.length && <li className="p-8 text-center text-cinza">Nenhum serviço cadastrado.</li>}
      </ul>
    </>
  );
}
