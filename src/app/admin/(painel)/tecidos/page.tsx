import { CabecalhoAdmin, Cartao } from "@/components/admin/ui";
import { BotaoConfirmar } from "@/components/admin/widgets";
import { exigirAdmin } from "@/lib/admin";
import { excluirOpcao, salvarOpcao } from "../acoes";

export const metadata = { title: "Tecidos e acionamentos" };

type Linha = { id: string; nome: string; slug: string; explicacao: string | null; ativo: boolean; ordem: number; icone?: string | null };

const ICONES = [
  ["sparkles", "Brilho (decorativo)"],
  ["sun", "Sol (tela solar)"],
  ["moon", "Lua (blackout)"],
];

function Formulario({ tabela, item }: { tabela: "tecidos" | "acionamentos"; item?: Linha }) {
  return (
    <form action={salvarOpcao} className="grid gap-3 border-b border-linha py-5 last:border-0 md:grid-cols-12">
      <input type="hidden" name="tabela" value={tabela} />
      {item && <input type="hidden" name="id" value={item.id} />}
      <input name="nome" defaultValue={item?.nome} placeholder="Nome" required aria-label="Nome" className="campo py-2 md:col-span-3" />
      <textarea name="explicacao" defaultValue={item?.explicacao ?? ""} placeholder="Explicação para o cliente" aria-label="Explicação" rows={2} className="campo resize-y py-2 md:col-span-5" />
      {tabela === "tecidos" ? (
        <select name="icone" defaultValue={item?.icone ?? "sparkles"} aria-label="Ícone" className="campo py-2 md:col-span-2">
          {ICONES.map(([v, n]) => (
            <option key={v} value={v}>
              {n}
            </option>
          ))}
        </select>
      ) : (
        <span className="md:col-span-2" />
      )}
      <input type="number" name="ordem" defaultValue={item?.ordem ?? 0} aria-label="Ordem" className="campo py-2 md:col-span-1" />
      <label className="flex items-center gap-2 text-sm md:col-span-1">
        <input type="checkbox" name="ativo" defaultChecked={item?.ativo ?? true} className="size-4 accent-preto" /> No site
      </label>
      <div className="flex items-center gap-4 md:col-span-12">
        <button className="btn-preto px-4 py-2 text-[11px]">{item ? "Salvar" : "Adicionar"}</button>
        {item && (
          <BotaoConfirmar acao={excluirOpcao.bind(null, tabela, item.id)} pergunta={`Excluir "${item.nome}"? Ele sai de todos os modelos.`} className="text-xs">
            Excluir
          </BotaoConfirmar>
        )}
      </div>
    </form>
  );
}

export default async function Tecidos() {
  const { sb } = await exigirAdmin();
  const [{ data: tecidos }, { data: acionamentos }] = await Promise.all([
    sb.from("tecidos").select("*").order("ordem"),
    sb.from("acionamentos").select("*").order("ordem"),
  ]);
  return (
    <>
      <CabecalhoAdmin
        titulo="Tecidos e acionamentos"
        texto="Aparecem nos blocos “Entenda os tecidos” e “Acionamento” e na ficha de cada modelo. A explicação deve ajudar o cliente a escolher sozinho."
      />
      <Cartao titulo="Tecidos" className="mb-6">
        {(tecidos ?? []).map((t) => (
          <Formulario key={t.id} tabela="tecidos" item={t} />
        ))}
        <p className="mt-6 text-xs uppercase tracking-wider text-cinza">Novo tecido</p>
        <Formulario tabela="tecidos" />
      </Cartao>
      <Cartao titulo="Acionamentos">
        {(acionamentos ?? []).map((a) => (
          <Formulario key={a.id} tabela="acionamentos" item={a} />
        ))}
        <p className="mt-6 text-xs uppercase tracking-wider text-cinza">Novo acionamento</p>
        <Formulario tabela="acionamentos" />
      </Cartao>
    </>
  );
}
