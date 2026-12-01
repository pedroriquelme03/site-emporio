import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { Aviso } from "@/components/admin/widgets";
import { exigirAdmin } from "@/lib/admin";

export const metadata = { title: "Serviços" };

export default async function Servicos({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { sb } = await exigirAdmin();
  const [{ data: servicos }, sp] = await Promise.all([sb.from("servicos").select("*").order("ordem"), searchParams]);
  return (
    <>
      <CabecalhoAdmin titulo="Serviços" texto="Lavagem, higienização, manutenção, instalação e outros.">
        <Link href="/admin/servicos/novo" className="btn-preto px-5 py-2.5">
          <Plus className="size-4" /> Novo serviço
        </Link>
      </CabecalhoAdmin>
      {sp.ok && <Aviso>Serviço salvo.</Aviso>}
      <ul className="grid gap-3">
        {(servicos ?? []).map((s) => (
          <li key={s.id}>
            <Link href={`/admin/servicos/${s.id}`} className="flex items-center gap-4 bg-branco p-3 hover:ring-1 hover:ring-preto">
              <div className="relative size-16 shrink-0 bg-gelo">{s.foto && <Image src={s.foto} alt="" fill sizes="64px" className="object-cover" />}</div>
              <div className="flex-1">
                <p className="font-medium">{s.nome}</p>
                <p className="text-sm text-cinza">{s.descricao_curta}</p>
              </div>
              <span className={s.ativo ? "text-xs text-green-700" : "text-xs text-cinza"}>{s.ativo ? "No site" : "Oculto"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
