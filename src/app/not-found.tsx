import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { BotaoOrcamento, BotaoWhatsApp, OrcamentoProvider } from "@/components/orcamento/Orcamento";
import { getConfig, getOpcoesFormulario } from "@/lib/data";
import { VITRINES } from "@/lib/site";

export default async function NaoEncontrado() {
  const [config, opcoes] = await Promise.all([getConfig(), getOpcoesFormulario()]);
  return (
    <OrcamentoProvider numero={config.whatsapp} opcoes={opcoes}>
      <Header telefone={config.telefone} />
      <main className="bg-preto pb-28 pt-44 text-branco">
        <div className="container-site max-w-3xl text-center">
          <p className="sobretitulo text-branco/50">Erro 404</p>
          <h1 className="mt-5 text-5xl md:text-6xl">Página não encontrada.</h1>
          <p className="mx-auto mt-6 max-w-lg text-branco/65">
            O endereço mudou ou a peça já foi vendida. Conte o que você procura que a gente ajuda a encontrar.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <BotaoOrcamento className="btn-branco" />
            <BotaoWhatsApp mensagem="Olá! Vim pelo site e não encontrei o que procurava." origem="404" className="btn-contorno-claro" />
          </div>
          <ul className="mt-16 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[12px] uppercase tracking-[0.2em] text-branco/60">
            {Object.values(VITRINES).map((v) => (
              <li key={v.rota}>
                <Link href={v.rota} className="hover:text-branco">
                  {v.nome}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/servicos" className="hover:text-branco">
                Serviços
              </Link>
            </li>
          </ul>
        </div>
      </main>
      <Footer config={config} />
    </OrcamentoProvider>
  );
}
