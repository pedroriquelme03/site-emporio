import { getModelosFormulario } from "@/lib/data";
import { SITE, whatsappLink } from "@/lib/site";
import { FormOrcamento, type CategoriaForm } from "./FormOrcamento";

/** Seção escura com o formulário de orçamento. Usada no fim das páginas de produto e serviço. */
export async function BlocoOrcamento({
  id = "orcamento",
  titulo = "Solicite seu orçamento",
  texto = "Conte o que você precisa. Respondemos pelo WhatsApp e, se for o caso, agendamos uma visita técnica.",
  categoria,
  modelo,
  origem,
}: {
  id?: string;
  titulo?: string;
  texto?: string;
  categoria?: CategoriaForm;
  modelo?: string;
  origem: string;
}) {
  const modelos = await getModelosFormulario();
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
            <a href={whatsappLink("Olá! Vim pelo site.")} target="_blank" rel="noopener" className="text-branco underline decoration-dourado underline-offset-4">
              WhatsApp {SITE.telefoneExibicao}
            </a>
          </p>
        </div>
        <div className="lg:col-span-7">
          <FormOrcamento modelos={modelos} categoriaInicial={categoria} modeloInicial={modelo} origem={origem} claro />
        </div>
      </div>
    </section>
  );
}
