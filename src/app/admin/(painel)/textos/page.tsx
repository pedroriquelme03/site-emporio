import { CabecalhoAdmin, Cartao } from "@/components/admin/ui";
import { Aviso } from "@/components/admin/widgets";
import { exigirAdmin } from "@/lib/admin";
import { salvarTextos } from "../acoes";

export const metadata = { title: "Textos do site" };

/** Edição dos textos de config_site: sobre, história, garantia, endereço, horário, WhatsApp... */
export default async function Textos({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { sb } = await exigirAdmin();
  const [{ data: linhas }, sp] = await Promise.all([sb.from("config_site").select("*").order("ordem"), searchParams]);
  return (
    <>
      <CabecalhoAdmin
        titulo="Textos do site"
        texto="Endereço, horário, WhatsApp, Sobre nós, história e garantia. Onde aparecer [[PREENCHER: ...]], troque pelo texto real."
      />
      {sp.ok && <Aviso>Textos salvos. O site atualiza em instantes.</Aviso>}
      <form action={salvarTextos}>
        <Cartao>
          <div className="grid gap-6">
            {(linhas ?? []).map((l) => {
              const pendente = (l.valor ?? "").includes("[[PREENCHER");
              return (
                <div key={l.id}>
                  <label htmlFor={`cfg_${l.chave}`} className="rotulo">
                    {l.rotulo ?? l.chave} {pendente && <span className="ml-2 bg-dourado px-1.5 py-0.5 text-[10px] text-preto">Pendente</span>}
                  </label>
                  {l.formato === "texto" ? (
                    <input id={`cfg_${l.chave}`} name={`cfg_${l.chave}`} defaultValue={l.valor ?? ""} className="campo" />
                  ) : (
                    <textarea
                      id={`cfg_${l.chave}`}
                      name={`cfg_${l.chave}`}
                      defaultValue={l.valor ?? ""}
                      rows={l.formato === "markdown" ? 8 : 3}
                      className="campo resize-y"
                    />
                  )}
                  {(l.ajuda || l.formato === "markdown") && (
                    <p className="mt-1.5 text-xs text-cinza">
                      {l.ajuda} {l.formato === "markdown" && "Use ## para subtítulos, **negrito** e - para listas."}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Cartao>
        <div className="sticky bottom-0 -mx-4 mt-6 border-t border-linha bg-gelo/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
          <button type="submit" className="btn-preto">
            Salvar textos
          </button>
        </div>
      </form>
    </>
  );
}
