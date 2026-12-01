import { AreaTexto, Caixa, Campo, CamposSeo, Cartao, DISPONIBILIDADES, Selecao } from "@/components/admin/ui";
import { TIPOS, type Tipo } from "@/lib/site";
import type { Categoria, Opcao, Produto } from "@/lib/types";
import { salvarProduto } from "../acoes";

const GRUPOS: { grupo: Opcao["grupo"]; nome: string; tipos: Tipo[] }[] = [
  { grupo: "tecido", nome: "Tecidos", tipos: ["cortina", "persiana"] },
  { grupo: "material", nome: "Materiais das lâminas", tipos: ["persiana"] },
  { grupo: "prega", nome: "Pregas", tipos: ["cortina"] },
  { grupo: "acionamento", nome: "Acionamentos", tipos: ["cortina", "persiana"] },
  { grupo: "acabamento", nome: "Acabamentos", tipos: ["cortina", "persiana"] },
  { grupo: "cor", nome: "Cores", tipos: ["cortina", "persiana", "movel", "decoracao"] },
];

export function FormProduto({
  tipo,
  produto,
  interno,
  categorias,
  opcoes,
  marcadas,
}: {
  tipo: Tipo;
  produto?: Produto | null;
  interno?: { fornecedor: string | null; observacoes: string | null } | null;
  categorias: Categoria[];
  opcoes: Opcao[];
  marcadas: string[];
}) {
  const sobMedida = tipo === "cortina" || tipo === "persiana";
  const grupos = GRUPOS.filter((g) => g.tipos.includes(tipo) && opcoes.some((o) => o.grupo === g.grupo));

  return (
    <form action={salvarProduto} className="grid gap-6">
      <input type="hidden" name="tipo" value={tipo} />
      {produto && <input type="hidden" name="id" value={produto.id} />}

      <Cartao titulo="Informações">
        <div className="grid gap-5 md:grid-cols-2">
          <Campo rotulo="Nome" nome="nome" valor={produto?.nome} obrigatorio className="md:col-span-2" />
          <Selecao
            rotulo="Categoria"
            nome="categoria_id"
            valor={produto?.categoria_id}
            opcoes={[{ valor: "", nome: "Sem categoria" }, ...categorias.map((c) => ({ valor: c.id, nome: c.nome }))]}
          />
          <Selecao
            rotulo="Disponibilidade"
            nome="disponibilidade"
            valor={produto?.disponibilidade ?? (sobMedida ? "encomenda" : "showroom")}
            opcoes={DISPONIBILIDADES}
          />
          <Campo rotulo="Código interno" nome="codigo" valor={produto?.codigo} dica="Aparece na mensagem do WhatsApp para a equipe achar a peça." />
          <Campo rotulo="Ordem" nome="ordem" tipo="number" valor={produto?.ordem ?? 0} dica="Menor aparece primeiro." />
          <AreaTexto rotulo="Resumo (1 a 2 frases)" nome="resumo" valor={produto?.resumo} linhas={2} className="md:col-span-2" maxLength={300} />
          <AreaTexto
            rotulo="Descrição"
            nome="descricao"
            valor={produto?.descricao}
            linhas={8}
            className="md:col-span-2"
            dica="Aceita Markdown: ## Subtítulo, **negrito**, - listas."
          />
          <AreaTexto
            rotulo="Características (uma por linha)"
            nome="caracteristicas"
            valor={produto?.caracteristicas?.join("\n")}
            linhas={4}
            placeholder={"Estrutura em madeira maciça\nTecido impermeabilizado"}
          />
          <AreaTexto rotulo="Medidas" nome="medidas" valor={produto?.medidas} linhas={4} placeholder={"L 2,20 m × P 0,95 m × A 0,85 m"} />
          <AreaTexto
            rotulo="Personalização e medidas especiais"
            nome="personalizacao"
            valor={produto?.personalizacao}
            linhas={3}
            className="md:col-span-2"
            dica="O que o cliente pode escolher: medidas, tecido, cor, acabamento, acionamento…"
          />
          <Caixa rotulo="Destaque (aparece primeiro no catálogo)" nome="destaque" marcado={produto?.destaque} />
        </div>
      </Cartao>

      {grupos.length > 0 && (
        <Cartao titulo="Opções deste modelo">
          <input type="hidden" name="opcoes_enviadas" value="1" />
          <div className="grid gap-8 md:grid-cols-2">
            {grupos.map((g) => (
              <fieldset key={g.grupo}>
                <legend className="rotulo">{g.nome}</legend>
                <div className="mt-2 grid gap-2">
                  {opcoes
                    .filter((o) => o.grupo === g.grupo)
                    .map((o) => (
                      <label key={o.id} className="flex items-center gap-2.5 text-sm">
                        <input type="checkbox" name="opcao" value={o.id} defaultChecked={marcadas.includes(o.id)} className="size-4 accent-preto" />
                        {o.nome}
                        {o.subtipo && <span className="text-xs text-cinza">({o.subtipo.replace("_", " ")})</span>}
                      </label>
                    ))}
                </div>
              </fieldset>
            ))}
          </div>
          <p className="mt-5 text-xs text-cinza">Cadastre novos tecidos, pregas e acionamentos em “Tecidos e opções”.</p>
        </Cartao>
      )}

      <Cartao titulo="Interno (não aparece no site)">
        <div className="grid gap-5 md:grid-cols-2">
          <Campo rotulo="Fornecedor" nome="fornecedor" valor={interno?.fornecedor} />
          <AreaTexto rotulo="Observações" nome="observacoes" valor={interno?.observacoes} linhas={2} />
        </div>
      </Cartao>

      <Cartao titulo="Google (SEO)">
        <div className="grid gap-5">
          <Campo
            rotulo="Endereço da página (slug)"
            nome="slug"
            valor={produto?.slug}
            dica={`Fica ${TIPOS[tipo].rota}/esse-texto. Em branco, é gerado a partir do nome.`}
          />
          <CamposSeo titulo={produto?.seo_titulo} descricao={produto?.seo_descricao} />
        </div>
      </Cartao>

      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-linha bg-gelo/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
        <button type="submit" className="btn-preto">
          Salvar
        </button>
        {!produto && <p className="self-center text-sm text-cinza">Depois de salvar você poderá enviar as fotos.</p>}
      </div>
    </form>
  );
}
