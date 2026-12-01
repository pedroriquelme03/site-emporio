import { ShieldCheck } from "lucide-react";
import { BotaoWhatsApp } from "@/components/orcamento/Orcamento";
import { CabecalhoPagina, Prosa } from "@/components/ui";
import { getConfig } from "@/lib/data";
import { markdownParaHtml } from "@/lib/markdown";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Garantia",
  descricao: "Garantia e pós-venda das cortinas, persianas e serviços da Empório em Foz do Iguaçu.",
  caminho: "/garantias",
});

/** Termos da garantia: texto editável no painel (Textos do site → Termos da garantia). */
export default async function Garantia() {
  const { garantia } = await getConfig();
  return (
    <>
      <CabecalhoPagina sobretitulo="Pós-venda" titulo="Garantia" texto="Cuidamos do que fazemos também depois da instalação." />
      <section className="secao">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <ShieldCheck className="size-10 text-dourado lg:col-span-1" strokeWidth={1} aria-hidden="true" />
          <div className="lg:col-span-8">
            <Prosa html={markdownParaHtml(garantia)} />
            <div className="mt-12 border-t border-linha pt-8">
              <p className="text-cinza">Precisa acionar a garantia ou tirar uma dúvida?</p>
              <BotaoWhatsApp
                mensagem="Olá! Gostaria de falar sobre a garantia de um produto."
                origem="garantia"
                className="btn-preto mt-5"
              >
                Falar com o pós-venda
              </BotaoWhatsApp>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
