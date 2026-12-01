import Link from "next/link";
import { BotaoConfirmar, SelectAoVivo } from "@/components/admin/widgets";
import { CabecalhoAdmin, STATUS_LEAD } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import type { Lead } from "@/lib/types";
import { atualizarLead, excluirLead, mudarStatusLead } from "../acoes";
import { ObservacaoLead } from "./ObservacaoLead";

export const metadata = { title: "Leads" };

type Props = { searchParams: Promise<{ status?: string; categoria?: string; de?: string; ate?: string; q?: string }> };

export default async function Leads({ searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const f = await searchParams;

  let q = sb.from("leads").select("*").order("criado_em", { ascending: false }).limit(500);
  if (f.status) q = q.eq("status", f.status);
  if (f.categoria) q = q.eq("categoria", f.categoria);
  if (f.de) q = q.gte("criado_em", f.de);
  if (f.ate) q = q.lte("criado_em", `${f.ate}T23:59:59`);
  if (f.q) q = q.or(`nome.ilike.%${f.q.replace(/[%,()]/g, "")}%,whatsapp.ilike.%${f.q.replace(/\D/g, "") || "x"}%`);
  const { data } = await q;
  const leads = (data as Lead[]) ?? [];

  const csv = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <CabecalhoAdmin
        titulo="Leads"
        texto="Contatos do formulário de orçamento. Todo envio é gravado aqui antes de abrir o WhatsApp, mesmo que a pessoa não mande a mensagem."
      >
        <a href={`/admin/leads/csv?${csv}`} className="btn-contorno px-5 py-2.5">
          Exportar CSV
        </a>
      </CabecalhoAdmin>

      <form className="mb-6 grid gap-3 bg-branco p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input name="q" defaultValue={f.q} placeholder="Nome ou WhatsApp" className="campo py-2 text-sm lg:col-span-2" />
        <select name="status" defaultValue={f.status ?? ""} className="campo py-2 text-sm">
          <option value="">Todos os status</option>
          {STATUS_LEAD.map((s) => (
            <option key={s.valor} value={s.valor}>
              {s.nome}
            </option>
          ))}
        </select>
        <select name="categoria" defaultValue={f.categoria ?? ""} className="campo py-2 text-sm">
          <option value="">Todas as categorias</option>
          {["Cortinas", "Persianas", "Móveis", "Decoração", "Serviços (lavagem, manutenção…)"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input type="date" name="de" defaultValue={f.de} className="campo py-2 text-sm" aria-label="De" />
        <input type="date" name="ate" defaultValue={f.ate} className="campo py-2 text-sm" aria-label="Até" />
        <div className="flex gap-3 sm:col-span-2 lg:col-span-6">
          <button className="btn-preto px-5 py-2.5">Filtrar</button>
          <Link href="/admin/leads" className="btn-contorno px-5 py-2.5">
            Limpar
          </Link>
          <p className="ml-auto self-center text-sm text-cinza">{leads.length} leads</p>
        </div>
      </form>

      <div className="space-y-3">
        {leads.map((l) => {
          const zap = `https://wa.me/${l.whatsapp.length <= 11 ? "55" : ""}${l.whatsapp}`;
          return (
            <article key={l.id} className="grid gap-4 bg-branco p-5 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="font-medium">{l.nome}</p>
                <a href={zap} target="_blank" rel="noopener" className="text-sm underline">
                  {l.whatsapp.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3")}
                </a>
                <p className="mt-1 text-xs text-cinza">{new Date(l.criado_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</p>
              </div>
              <div className="text-sm md:col-span-5">
                <p>
                  <span className="text-cinza">Categoria:</span> {l.categoria || "—"}
                  {l.modelo && (
                    <>
                      {" "}
                      · <span className="text-cinza">Modelo:</span> {l.modelo}
                    </>
                  )}
                </p>
                {l.necessidade && <p className="mt-1">{l.necessidade}</p>}
                <p className="mt-1 text-xs text-cinza">
                  {[l.pagina, l.origem, l.utm && Object.values(l.utm).join(" / ")].filter(Boolean).join(" · ")}
                </p>
                <ObservacaoLead valor={l.observacoes} salvar={atualizarLead.bind(null, l.id)} />
              </div>
              <div className="flex flex-col items-start gap-3 md:col-span-3 md:items-end">
                <SelectAoVivo valor={l.status} opcoes={STATUS_LEAD} onMudar={mudarStatusLead.bind(null, l.id)} />
                <BotaoConfirmar acao={excluirLead.bind(null, l.id)} pergunta={`Excluir o lead de ${l.nome}?`}>
                  Excluir
                </BotaoConfirmar>
              </div>
            </article>
          );
        })}
        {!leads.length && <p className="bg-branco p-8 text-center text-cinza">Nenhum lead encontrado.</p>}
      </div>
    </>
  );
}
