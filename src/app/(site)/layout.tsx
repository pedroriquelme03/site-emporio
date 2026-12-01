import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { OrcamentoProvider } from "@/components/orcamento/Orcamento";
import { JsonLd } from "@/components/ui";
import { WhatsAppFlutuante } from "@/components/WhatsAppFlutuante";
import { getConfig, getOpcoesFormulario } from "@/lib/data";
import { negocioLocalJsonLd } from "@/lib/seo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [config, opcoes] = await Promise.all([getConfig(), getOpcoesFormulario()]);
  return (
    <OrcamentoProvider numero={config.whatsapp} opcoes={opcoes}>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-branco focus:p-3">
        Pular para o conteúdo
      </a>
      <Header telefone={config.telefone} />
      <main id="conteudo">{children}</main>
      <Footer config={config} />
      <WhatsAppFlutuante />
      <JsonLd dados={negocioLocalJsonLd(config)} />
    </OrcamentoProvider>
  );
}
