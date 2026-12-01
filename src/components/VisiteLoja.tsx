import { Clock, MapPin, Phone } from "lucide-react";
import { SITE } from "@/lib/site";
import type { Config } from "@/lib/types";
import { Foto } from "./Foto";
import { BotaoWhatsApp } from "./orcamento/Orcamento";
import { TituloSecao } from "./ui";

/** "Visite nosso showroom": foto da loja, endereço, horário e mapa. Usado no Sobre e no Início. */
export function VisiteLoja({
  config,
  foto,
  titulo = "Visite nosso showroom",
}: {
  config: Config;
  foto?: { url: string; alt: string } | null;
  titulo?: string;
}) {
  return (
    <section id="showroom" className="secao scroll-mt-20 bg-gelo">
      <div className="container-site grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <TituloSecao sobretitulo="Foz do Iguaçu" titulo={titulo} />
          <address className="mt-10 space-y-6 not-italic">
            <p className="flex gap-4">
              <MapPin className="mt-1 size-5 shrink-0 text-dourado" strokeWidth={1.25} />
              <span className="text-lg">{config.endereco}</span>
            </p>
            <p className="flex gap-4">
              <Clock className="mt-1 size-5 shrink-0 text-dourado" strokeWidth={1.25} />
              <span className="whitespace-pre-line text-lg">{config.horario}</span>
            </p>
            <p className="flex gap-4">
              <Phone className="mt-1 size-5 shrink-0 text-dourado" strokeWidth={1.25} />
              <a href={`tel:+55${config.telefone.replace(/\D/g, "")}`} className="text-lg hover:underline">
                {config.telefone}
              </a>
            </p>
          </address>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={SITE.mapsUrl} target="_blank" rel="noopener" className="btn-preto">
              Como chegar
            </a>
            <BotaoWhatsApp mensagem="Olá! Gostaria de agendar uma visita ao showroom." origem="visite-loja" />
          </div>
        </div>
        <div className="grid gap-4 lg:col-span-7">
          <Foto src={foto?.url} alt={foto?.alt || "Fachada da loja em Foz do Iguaçu"} pendente="Fachada da loja" className="aspect-[16/9]" />
          <iframe
            src={SITE.mapsEmbed}
            title="Mapa: localização do showroom em Foz do Iguaçu"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-72 w-full border-0 grayscale"
          />
        </div>
      </div>
    </section>
  );
}
