import { CheckCircle2, Download, MessageCircle } from "lucide-react";
import { CabecalhoAdmin, STATUS_LEAD } from "@/components/admin/ui";
import { BotaoConfirmar, SelectAoVivo } from "@/components/admin/widgets";
import { exigirAdmin } from "@/lib/admin";
import { PRODUTOS_FORM } from "@/lib/site";
import { excluirLead, mudarStatusLead } from "../acoes";
import { ObservacaoLead } from "./ObservacaoLead";
import { filtrarLeads, type FiltrosLead } from "./filtro";

export const metadata = { title: "Leads" };

type Props = { searchParams: Promise<FiltrosLead> };

export default async function Leads({ searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const f = await searchParams;
  const { data: leads, error } = await filtrarLeads(sb, f).limit(300);
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <CabecalhoAdmin
        titulo="Leads"
        texto="Todo pedido de orçamento fica salvo aqui, mesmo que a pessoa não tenha enviado a mensagem no WhatsApp."
      >
        <a href={`/admin/leads/csv${qs ? `?${qs}` : ""}`} className="btn-contorno px-5 py-2.5">
          <Download className="size-4" /> Exportar CSV
        </a>
      </CabecalhoAdmin>

      <form className="mb-6 grid gap-3 bg-branco p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input name="busca" defaultValue={f.busca} placeholder="Nome ou cidade" className="campo py-2 text-sm lg:col-span-2" aria-label="Buscar por nome ou cidade" />
        <select name="status" defaultValue={f.status ?? ""} className="campo py-2 text-sm" aria-label="Status">
          <option value="">Todos os status</option>
          {STATUS_LEAD.map((s) => (
            <option key={s.valor} value={s.valor}>
              {s.nome}
            </option>
          ))}
        </select>
        <select name="produto" defaultValue={f.produto ?? ""} className="campo py-2 text-sm" aria-label="Produto">
          <option value="">Todos os produtos</option>
          {PRODUTOS_FORM.map((p) => (
            <option key={p.valor} value={p.nome}>
              {p.nome}
            </option>
          ))}
        </select>
        <input type="date" name="de" defaultValue={f.de} className="campo py-2 text-sm" aria-label="De" />
        <input type="date" name="ate" defaultValue={f.ate} className="campo py-2 text-sm" aria-label="Até" />
        <div className="flex gap-3 lg:col-span-6">
          <button className="btn-preto px-5 py-2">Filtrar</button>
          {qs && (
            <a href="/admin/leads" className="self-center text-sm underline">
              Limpar
            </a>
          )}
        </div>
      </form>

      {error && <p className="text-red-700">Erro ao carregar: {error.message}</p>}
      {!leads?.length ? (
        <p className="bg-branco p-10 text-center text-cinza">Nenhum lead {qs ? "com esses filtros" : "ainda"}.</p>
      ) : (
        <ul className="grid gap-3">
          {leads.map((l) => (
            <li key={l.id} className="grid gap-4 bg-branco p-5 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-lg font-medium">{l.nome}</p>
                <p className="text-sm text-cinza">
                  {l.cidade} · {new Date(l.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-cinza">
                  {l.enviou_whatsapp ? (
                    <>
                      <CheckCircle2 className="size-3.5 text-green-700" /> Seguiu para o WhatsApp
                    </>
                  ) : (
                    <>
                      <MessageCircle className="size-3.5" /> Não confirmou o envio no WhatsApp
                    </>
                  )}
                </p>
              </div>
              <dl className="grid gap-1 text-sm lg:col-span-5">
                {[
                  ["Produto", l.produto],
                  ["Modelo / necessidade", l.modelo],
                  ["Medidas", l.medidas],
                  ["Página", l.origem_pagina],
                ]
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <dt className="text-cinza">{k}:</dt>
                      <dd className="break-words">{v}</dd>
                    </div>
                  ))}
              </dl>
              <div className="flex flex-col gap-3 lg:col-span-3">
                <SelectAoVivo
                  rotulo={`Status do lead de ${l.nome}`}
                  valor={l.status}
                  opcoes={STATUS_LEAD}
                  onMudar={mudarStatusLead.bind(null, l.id)}
                />
                <ObservacaoLead id={l.id} observacoes={l.observacoes} whatsapp={l.whatsapp} />
                <BotaoConfirmar acao={excluirLead.bind(null, l.id)} pergunta={`Excluir o lead de ${l.nome}? Não dá para desfazer.`} className="self-start text-xs">
                  Excluir
                </BotaoConfirmar>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
