import { FormOrcamento, type CategoriaForm } from "@/components/FormOrcamento";
import { getModelosFormulario } from "@/lib/data";
import { meta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = meta({
  titulo: "Solicitar orçamento",
  descricao:
    "Peça um orçamento de cortinas, persianas, móveis, decoração ou serviços em Foz do Iguaçu. Responda 5 perguntas e continue pelo WhatsApp.",
  caminho: "/orcamento",
});

const VALIDAS: CategoriaForm[] = ["cortina", "persiana", "movel", "decoracao", "servico"];

export default async function Orcamento({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const modelos = await getModelosFormulario();
  const categoria = VALIDAS.includes(sp.categoria as CategoriaForm) ? (sp.categoria as CategoriaForm) : undefined;

  return (
    <section className="bg-preto pb-24 pt-32 text-branco md:pt-40">
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="mb-5 flex items-center gap-4">
            <span className="filete" />
            <p className="sobretitulo text-branco/60">Orçamento</p>
          </div>
          <h1 className="text-5xl md:text-6xl">Conte o que você precisa.</h1>
          <p className="mt-6 max-w-md text-lg text-branco/65">
            Responda algumas perguntas e continue o atendimento pelo WhatsApp com uma das nossas consultoras.
          </p>
          <ol className="mt-12 space-y-5 text-sm text-branco/60">
            <li>
              <span className="mr-3 font-serif text-xl text-dourado">1</span> Você envia o pedido
            </li>
            <li>
              <span className="mr-3 font-serif text-xl text-dourado">2</span> Conversamos pelo WhatsApp
            </li>
            <li>
              <span className="mr-3 font-serif text-xl text-dourado">3</span> Agendamos a visita técnica, se necessário
            </li>
          </ol>
          <p className="mt-12 text-sm text-branco/45">
            {SITE.endereco.rua} · {SITE.endereco.cidade}
          </p>
        </div>
        <div className="lg:col-span-7">
          <FormOrcamento modelos={modelos} categoriaInicial={categoria} modeloInicial={sp.modelo?.slice(0, 120)} origem="pagina-orcamento" claro />
        </div>
      </div>
    </section>
  );
}
