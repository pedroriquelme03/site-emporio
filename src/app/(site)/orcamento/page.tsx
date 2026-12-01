import { FormOrcamentoEmbutido } from "@/components/orcamento/Orcamento";
import { getConfig } from "@/lib/data";
import { meta } from "@/lib/seo";
import { PRODUTOS_FORM, type ProdutoForm } from "@/lib/site";

export const metadata = meta({
  titulo: "Solicitar orçamento",
  descricao:
    "Peça um orçamento de cortinas, persianas, móveis, decoração ou serviços em Foz do Iguaçu. Cinco perguntas rápidas e você continua pelo WhatsApp.",
  caminho: "/orcamento",
});

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function Orcamento({ searchParams }: Props) {
  const sp = await searchParams;
  const config = await getConfig();
  const produto = PRODUTOS_FORM.some((p) => p.valor === sp.produto) ? (sp.produto as ProdutoForm) : undefined;
  const modelo = sp.modelo?.replace(/\s+/g, " ").trim().slice(0, 120) || undefined;

  return (
    <section className="bg-preto pb-24 pt-32 text-branco md:pt-40">
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="mb-5 flex items-center gap-4">
            <span className="filete" />
            <p className="sobretitulo text-branco/60">Orçamento</p>
          </div>
          <h1 className="text-5xl md:text-6xl">Conte o que você precisa</h1>
          <p className="mt-6 max-w-md text-lg text-branco/65">
            Cinco perguntas rápidas. Depois você continua a conversa pelo WhatsApp com a nossa equipe.
          </p>
          <ol className="mt-12 space-y-5 text-sm text-branco/60">
            {["Você envia o pedido", "Conversamos pelo WhatsApp", "Agendamos a visita técnica, se for o caso"].map((t, i) => (
              <li key={t}>
                <span className="mr-3 font-serif text-xl text-dourado">{i + 1}</span> {t}
              </li>
            ))}
          </ol>
          <p className="mt-12 text-sm text-branco/55">{config.endereco}</p>
        </div>
        <div className="lg:col-span-7">
          <FormOrcamentoEmbutido inicial={{ produto, modelo, origem: "/orcamento" }} claro />
        </div>
      </div>
    </section>
  );
}
