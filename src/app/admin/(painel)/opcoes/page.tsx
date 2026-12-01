import { BotaoConfirmar, CampoImagem } from "@/components/admin/widgets";
import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import type { GrupoOpcao, Opcao } from "@/lib/types";
import { excluirOpcao, salvarOpcao } from "../acoes";

export const metadata = { title: "Tecidos e opções" };

const GRUPOS: { grupo: GrupoOpcao; nome: string; texto: string; subtipos?: { valor: string; nome: string }[] }[] = [
  {
    grupo: "tecido",
    nome: "Tecidos",
    texto: "Aparecem no guia de tecidos e na página de cada modelo, agrupados pelo tipo.",
    subtipos: [
      { valor: "decorativo", nome: "Decorativo" },
      { valor: "tela_solar", nome: "Tela solar" },
      { valor: "blackout", nome: "Blackout" },
    ],
  },
  { grupo: "prega", nome: "Pregas", texto: "Modelos de prega das cortinas." },
  {
    grupo: "acionamento",
    nome: "Acionamentos",
    texto: "Formas de abrir e fechar.",
    subtipos: [
      { valor: "manual", nome: "Manual" },
      { valor: "motorizado", nome: "Motorizado" },
    ],
  },
  { grupo: "material", nome: "Materiais", texto: "Materiais das lâminas de persianas." },
  { grupo: "acabamento", nome: "Acabamentos", texto: "Bandôs, caixas, guias laterais e outros acabamentos." },
  { grupo: "cor", nome: "Cores", texto: "Cores e amostras. Envie a foto da amostra para aparecer na página." },
];

export default async function Opcoes() {
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("opcoes").select("*").order("grupo").order("ordem");
  const opcoes = (data as Opcao[]) ?? [];

  return (
    <>
      <CabecalhoAdmin
        titulo="Tecidos e opções"
        texto="Opções técnicas de cortinas e persianas. Depois de cadastrar, marque em cada modelo quais opções ele aceita."
      />
      <div className="grid gap-8">
        {GRUPOS.map((g) => (
          <section key={g.grupo} className="bg-branco p-5 md:p-7">
            <h2 className="text-2xl">{g.nome}</h2>
            <p className="mt-1 text-sm text-cinza">{g.texto}</p>
            <div className="mt-5 grid gap-4">
              {opcoes
                .filter((o) => o.grupo === g.grupo)
                .map((o) => (
                  <details key={o.id} className="border border-linha">
                    <summary className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3 text-sm">
                      <span>
                        <strong className="font-medium">{o.nome}</strong>
                        {o.subtipo && <span className="ml-2 text-cinza">{g.subtipos?.find((s) => s.valor === o.subtipo)?.nome}</span>}
                      </span>
                      <span className="text-xs text-cinza">editar</span>
                    </summary>
                    <div className="border-t border-linha p-4">
                      <FormOpcao g={g} o={o} />
                      <div className="mt-4">
                        <BotaoConfirmar acao={excluirOpcao.bind(null, o.id)} pergunta={`Excluir "${o.nome}"? Ela sai de todos os modelos.`}>
                          Excluir
                        </BotaoConfirmar>
                      </div>
                    </div>
                  </details>
                ))}
            </div>
            <details className="mt-4">
              <summary className="cursor-pointer text-sm underline">+ Adicionar em {g.nome.toLowerCase()}</summary>
              <div className="mt-4 border border-dashed border-linha p-4">
                <FormOpcao g={g} />
              </div>
            </details>
          </section>
        ))}
      </div>
    </>
  );
}

function FormOpcao({ g, o }: { g: (typeof GRUPOS)[number]; o?: Opcao }) {
  return (
    <form action={salvarOpcao} className="grid gap-4 md:grid-cols-2">
      {o && <input type="hidden" name="id" value={o.id} />}
      <input type="hidden" name="grupo" value={g.grupo} />
      <div>
        <label className="rotulo">Nome</label>
        <input name="nome" defaultValue={o?.nome} required className="campo py-2 text-sm" />
      </div>
      {g.subtipos ? (
        <div>
          <label className="rotulo">Tipo</label>
          <select name="subtipo" defaultValue={o?.subtipo ?? g.subtipos[0].valor} className="campo py-2 text-sm">
            {g.subtipos.map((s) => (
              <option key={s.valor} value={s.valor}>
                {s.nome}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div>
          <label className="rotulo">Ordem</label>
          <input name="ordem" type="number" defaultValue={o?.ordem ?? 0} className="campo py-2 text-sm" />
        </div>
      )}
      <div className="md:col-span-2">
        <label className="rotulo">Descrição</label>
        <textarea name="descricao" defaultValue={o?.descricao ?? ""} rows={2} className="campo py-2 text-sm" />
      </div>
      {g.subtipos && <input type="hidden" name="ordem" value={o?.ordem ?? 0} />}
      <CampoImagem nome="imagem_url" valorInicial={o?.imagem_url} pasta={`opcoes/${g.grupo}`} rotulo="Imagem (opcional)" proporcao="aspect-square" />
      <div className="self-end">
        <button className="btn-preto px-5 py-2.5">Salvar</button>
      </div>
    </form>
  );
}
