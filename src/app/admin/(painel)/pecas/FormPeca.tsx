import { AreaTexto, Caixa, Campo, CamposSeo, Cartao, Selecao } from "@/components/admin/ui";
import type { Tabela } from "@/lib/database.types";
import { salvarPeca } from "../acoes";

/** Formulário da peça. O fornecedor fica num campo interno que nunca aparece no site. */
export function FormPeca({
  peca,
  categorias,
  vitrine,
  grupos,
}: {
  peca: Tabela<"pecas"> | null;
  categorias: { id: string; slug: string; nome: string }[];
  vitrine: "moveis" | "decoracao" | "sob_medida";
  grupos: string[];
}) {
  const padraoCat = categorias.find((c) => c.slug === vitrine)?.id;
  return (
    <form action={salvarPeca} className="grid gap-6">
      {peca && <input type="hidden" name="id" value={peca.id} />}
      <Cartao titulo="Dados da peça">
        <div className="grid gap-5 md:grid-cols-2">
          <Campo rotulo="Nome" nome="nome" valor={peca?.nome} obrigatorio className="md:col-span-2" placeholder="Ex.: Poltrona Giratória" />
          <Selecao
            rotulo="Categoria"
            nome="categoria_id"
            valor={peca?.categoria_id ?? padraoCat}
            opcoes={categorias.filter((c) => ["moveis", "decoracao", "sob_medida"].includes(c.slug)).map((c) => ({ valor: c.id, nome: c.nome }))}
          />
          <Selecao
            rotulo="Tipo"
            nome="tipo"
            valor={peca?.tipo ?? (vitrine === "sob_medida" ? "sob_medida" : "pronta_entrega")}
            opcoes={[
              { valor: "pronta_entrega", nome: "Pronta entrega (showroom)" },
              { valor: "sob_medida", nome: "Sob medida" },
            ]}
          />
          <div>
            <Campo rotulo="Grupo (filtro do site)" nome="grupo" lista="grupos" valor={peca?.grupo} placeholder="Ex.: Poltronas" />
            <datalist id="grupos">
              {grupos.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
            <p className="mt-1.5 text-xs text-cinza">Já usados: {grupos.join(", ") || "nenhum"}</p>
          </div>
          <Campo rotulo="Dimensões" nome="dimensoes" valor={peca?.dimensoes} placeholder="Ex.: L 80 × P 85 × A 90 cm" />
          <AreaTexto rotulo="Descrição" nome="descricao" valor={peca?.descricao} linhas={5} className="md:col-span-2" />
          <Selecao
            rotulo="Situação"
            nome="status"
            valor={peca?.status ?? "disponivel"}
            opcoes={[
              { valor: "disponivel", nome: "Disponível (aparece no site)" },
              { valor: "vendido", nome: "Vendido (sai do site)" },
            ]}
          />
          <Campo rotulo="Ordem na lista" nome="ordem" tipo="number" valor={peca?.ordem ?? 0} />
          <Campo rotulo="Endereço (slug)" nome="slug" valor={peca?.slug} dica="Deixe em branco para gerar pelo nome." />
          <div className="grid content-start gap-3">
            <Caixa rotulo="Aparece no site" nome="ativo" marcado={peca?.ativo ?? true} />
            <Caixa rotulo="Destaque na página inicial" nome="destaque" marcado={peca?.destaque ?? false} />
          </div>
        </div>
      </Cartao>

      <Cartao titulo="Só para a equipe (não aparece no site)" className="border-l-2 border-dourado">
        <Campo rotulo="Fornecedor" nome="fornecedor_interno" valor={peca?.fornecedor_interno} dica="Nunca é exibido no site, na busca nem no Google." />
      </Cartao>

      <Cartao titulo="Google (SEO)">
        <CamposSeo titulo={peca?.seo_title} descricao={peca?.seo_description} />
      </Cartao>

      <div className="sticky bottom-0 -mx-4 border-t border-linha bg-gelo/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
        <button type="submit" className="btn-preto">
          {peca ? "Salvar alterações" : "Criar peça e enviar fotos"}
        </button>
      </div>
    </form>
  );
}
