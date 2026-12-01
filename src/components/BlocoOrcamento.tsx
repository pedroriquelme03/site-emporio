import type { ProdutoForm } from "@/lib/site";
import { BotaoWhatsApp, FormOrcamentoEmbutido } from "./orcamento/Orcamento";

/** Seção escura com o formulário de orçamento. Fecha as páginas de produto e serviço. */
export function BlocoOrcamento({
  id = "orcamento",
  titulo = "Solicite seu orçamento",
  texto = "Conte o que você precisa. Respondemos pelo WhatsApp e, se for o caso, agendamos uma visita técnica.",
  produto,
  modelo,
}: {
  id?: string;
  titulo?: string;
  texto?: string;
  produto?: ProdutoForm;
  modelo?: string;
}) {
  return (
    <section id={id} className="scroll-mt-20 bg-preto py-20 text-branco md:py-28">
      <div className="container-site grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="mb-5 flex items-center gap-4">
            <span className="filete" />
            <p className="sobretitulo text-branco/60">Orçamento</p>
          </div>
          <h2 className="text-4xl md:text-5xl">{titulo}</h2>
          <p className="mt-6 max-w-md text-branco/65">{texto}</p>
          <p className="mt-8 text-sm text-branco/50">
            Prefere conversar direto?{" "}
            <BotaoWhatsApp
              mensagem={modelo ? `Olá! Vim pelo site e gostaria de saber mais sobre: ${modelo}.` : "Olá! Vim pelo site da Empório."}
              origem="bloco-orcamento"
              className="text-branco underline decoration-dourado underline-offset-4"
            >
              Fale no WhatsApp
            </BotaoWhatsApp>
          </p>
        </div>
        <div className="lg:col-span-7">
          <FormOrcamentoEmbutido inicial={{ produto, modelo }} claro />
        </div>
      </div>
    </section>
  );
}
