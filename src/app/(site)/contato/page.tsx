import { Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import { FormOrcamento } from "@/components/FormOrcamento";
import { CabecalhoPagina } from "@/components/ui";
import { getModelosFormulario } from "@/lib/data";
import { meta } from "@/lib/seo";
import { SITE, whatsappLink } from "@/lib/site";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Contato e endereço do showroom",
  descricao: `Fale com a Empório das Cortinas pelo WhatsApp ${SITE.telefoneExibicao} ou visite o showroom na ${SITE.endereco.rua}, ${SITE.endereco.cidade}.`,
  caminho: "/contato",
});

export default async function Contato() {
  const modelos = await getModelosFormulario();
  return (
    <>
      <CabecalhoPagina sobretitulo="Contato" titulo="Vamos conversar?" texto="Atendimento pelo WhatsApp ou no nosso showroom em Foz do Iguaçu." />
      <section className="py-20 md:py-28">
        <div className="container-site grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ul className="space-y-8">
              <Item icone={<MessageCircle className="size-5" />} titulo="WhatsApp">
                <a href={whatsappLink("Olá! Vim pelo site.")} target="_blank" rel="noopener" className="hover:underline">
                  {SITE.telefoneExibicao}
                </a>
              </Item>
              <Item icone={<Phone className="size-5" />} titulo="Telefone">
                <a href={`tel:${SITE.telefone.replace(/\D/g, "")}`} className="hover:underline">
                  {SITE.telefoneExibicao}
                </a>
              </Item>
              <Item icone={<MapPin className="size-5" />} titulo="Showroom">
                <a href={SITE.mapsUrl} target="_blank" rel="noopener" className="hover:underline">
                  {SITE.endereco.rua}
                  <br />
                  {SITE.endereco.bairro} · {SITE.endereco.cidade} · {SITE.endereco.uf}
                </a>
              </Item>
              <Item icone={<Instagram className="size-5" />} titulo="Instagram">
                <a href={SITE.instagram} target="_blank" rel="noopener" className="hover:underline">
                  {SITE.instagramUsuario}
                </a>
              </Item>
            </ul>
          </div>
          <div className="lg:col-span-7">
            <h2 className="text-4xl">Solicite um orçamento</h2>
            <p className="mt-3 text-cinza">Leva menos de um minuto. Você continua a conversa no WhatsApp.</p>
            <div className="mt-10">
              <FormOrcamento modelos={modelos} origem="contato" />
            </div>
          </div>
        </div>
      </section>
      <section aria-label="Mapa">
        <iframe
          title="Mapa do showroom da Empório das Cortinas"
          src={SITE.mapsEmbed}
          className="h-[420px] w-full grayscale"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </>
  );
}

function Item({ icone, titulo, children }: { icone: React.ReactNode; titulo: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-5 border-b border-linha pb-8">
      <span className="grid size-11 shrink-0 place-items-center bg-preto text-branco">{icone}</span>
      <div>
        <p className="sobretitulo">{titulo}</p>
        <div className="mt-2 text-lg">{children}</div>
      </div>
    </li>
  );
}
