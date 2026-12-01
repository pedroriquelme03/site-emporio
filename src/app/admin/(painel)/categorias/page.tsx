import { BotaoConfirmar } from "@/components/admin/widgets";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { TIPOS, type Tipo } from "@/lib/site";
import type { Categoria } from "@/lib/types";
import { excluirCategoria, salvarCategoria } from "../acoes";

export const metadata = { title: "Categorias" };

export default async function Categorias() {
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("categorias").select("*").order("tipo").order("ordem");
  const cats = (data as Categoria[]) ?? [];

  return (
    <>
      <CabecalhoAdmin titulo="Categorias" texto="As categorias viram os filtros dos catálogos. Desmarque “Ativa” para esconder sem apagar." />
      <div className="grid gap-8">
        {(Object.keys(TIPOS) as Tipo[]).map((tipo) => (
          <section key={tipo} className="bg-branco p-5 md:p-7">
            <h2 className="mb-4 text-2xl">{TIPOS[tipo].plural}</h2>
            <div className="divide-y divide-linha">
              {cats
                .filter((c) => c.tipo === tipo)
                .map((c) => (
                  <LinhaCategoria key={c.id} c={c} />
                ))}
            </div>
            <form action={salvarCategoria} className="mt-4 flex flex-wrap items-end gap-3 border-t border-linha pt-4">
              <input type="hidden" name="tipo" value={tipo} />
              <input type="hidden" name="ativo" value="on" />
              <input name="nome" placeholder="Nova categoria" required className="campo w-auto flex-1 py-2 text-sm" />
              <input name="ordem" type="number" placeholder="Ordem" className="campo w-24 py-2 text-sm" />
              <button className="btn-preto px-5 py-2.5">Adicionar</button>
            </form>
          </section>
        ))}
      </div>
    </>
  );
}

function LinhaCategoria({ c }: { c: Categoria }) {
  return (
    <div className="flex flex-wrap items-center gap-3 py-2">
      <form action={salvarCategoria} className="flex flex-1 flex-wrap items-center gap-3">
        <input type="hidden" name="id" value={c.id} />
        <input type="hidden" name="tipo" value={c.tipo} />
        <input type="hidden" name="slug" value={c.slug} />
        <input name="nome" defaultValue={c.nome} className="campo w-auto flex-1 py-2 text-sm" aria-label="Nome" />
        <input name="ordem" type="number" defaultValue={c.ordem} className="campo w-20 py-2 text-sm" aria-label="Ordem" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="ativo" defaultChecked={c.ativo} className="accent-preto" /> Ativa
        </label>
        <button className="text-sm underline">Salvar</button>
      </form>
      <BotaoConfirmar acao={excluirCategoria.bind(null, c.id)} pergunta={`Excluir a categoria "${c.nome}"? Os produtos dela ficam sem categoria.`}>
        Excluir
      </BotaoConfirmar>
    </div>
  );
}
