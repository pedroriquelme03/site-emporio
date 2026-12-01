import { AreaTexto, Caixa, Campo, CamposSeo, Cartao } from "@/components/admin/ui";
import type { Tabela } from "@/lib/database.types";
import { salvarModelo } from "../acoes";

type Opcao = { id: string; nome: string; explicacao: string | null };
type Ligacao = { id: string; observacao: string | null };

/** Formulário do modelo (cortina ou persiana). Tecidos e acionamentos com observação por modelo. */
export function FormModelo({
  modelo,
  categoriaId,
  tecidos,
  acionamentos,
  tecidosDoModelo = [],
  acionamentosDoModelo = [],
}: {
  modelo: Tabela<"modelos"> | null;
  categoriaId: string;
  tecidos: Opcao[];
  acionamentos: Opcao[];
  tecidosDoModelo?: Ligacao[];
  acionamentosDoModelo?: Ligacao[];
}) {
  const bloco = (titulo: string, prefixo: "tecido" | "acionamento", lista: Opcao[], marcados: Ligacao[], dicaObs: string) => (
    <Cartao titulo={titulo}>
      <input type="hidden" name={`${prefixo}s_enviados`} value="1" />
      <div className="grid gap-4">
        {lista.map((o) => {
          const l = marcados.find((x) => x.id === o.id);
          return (
            <div key={o.id} className="grid items-start gap-3 border-b border-linha pb-4 last:border-0 md:grid-cols-2">
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" name={prefixo} value={o.id} defaultChecked={Boolean(l)} className="mt-0.5 size-4 accent-preto" />
                <span>
                  <span className="font-medium">{o.nome}</span>
                  {o.explicacao && <span className="block text-xs text-cinza">{o.explicacao}</span>}
                </span>
              </label>
              <input name={`obs_${prefixo}_${o.id}`} defaultValue={l?.observacao ?? ""} placeholder={dicaObs} className="campo py-2 text-sm" aria-label={`Observação: ${o.nome}`} />
            </div>
          );
        })}
        {!lista.length && <p className="text-sm text-cinza">Cadastre primeiro em “Tecidos e acionamentos”.</p>}
      </div>
    </Cartao>
  );

  return (
    <form action={salvarModelo} className="grid gap-6">
      {modelo && <input type="hidden" name="id" value={modelo.id} />}
      <input type="hidden" name="categoria_id" value={modelo?.categoria_id ?? categoriaId} />

      <Cartao titulo="Dados do modelo">
        <div className="grid gap-5 md:grid-cols-2">
          <Campo rotulo="Nome" nome="nome" valor={modelo?.nome} obrigatorio className="md:col-span-2" placeholder="Ex.: Cortina Wave" />
          <AreaTexto rotulo="Descrição curta (aparece na lista)" nome="descricao_curta" valor={modelo?.descricao_curta} linhas={2} maxLength={200} className="md:col-span-2" />
          <AreaTexto
            rotulo="Descrição completa"
            nome="descricao"
            valor={modelo?.descricao}
            linhas={6}
            className="md:col-span-2"
            dica="Use ## para subtítulos e - para listas."
          />
          <AreaTexto
            rotulo="Acabamentos (opcional)"
            nome="acabamentos"
            valor={modelo?.acabamentos}
            linhas={3}
            className="md:col-span-2"
            dica="Se ficar vazio, a seção não aparece no site."
          />
          <Campo rotulo="Endereço (slug)" nome="slug" valor={modelo?.slug} dica="Deixe em branco para gerar pelo nome." />
          <Campo rotulo="Ordem na lista" nome="ordem" tipo="number" valor={modelo?.ordem ?? 0} />
          <div className="grid gap-3 md:col-span-2">
            <Caixa rotulo="Aparece no site" nome="ativo" marcado={modelo?.ativo ?? true} />
            <Caixa rotulo="Destaque na página inicial" nome="destaque" marcado={modelo?.destaque ?? false} />
          </div>
        </div>
      </Cartao>

      {bloco("Tecidos disponíveis", "tecido", tecidos, tecidosDoModelo, "Observação (ex.: prega wave)")}
      {bloco("Acionamentos disponíveis", "acionamento", acionamentos, acionamentosDoModelo, "Observação (opcional)")}

      <Cartao titulo="Google (SEO)">
        <CamposSeo titulo={modelo?.seo_title} descricao={modelo?.seo_description} />
      </Cartao>

      <div className="sticky bottom-0 -mx-4 border-t border-linha bg-gelo/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
        <button type="submit" className="btn-preto">
          {modelo ? "Salvar alterações" : "Criar modelo e enviar fotos"}
        </button>
      </div>
    </form>
  );
}
