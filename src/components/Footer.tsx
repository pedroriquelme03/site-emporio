import Image from "next/image";
import Link from "next/link";
import { Clock, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import { NAV, NAV_ORCAMENTO, SITE } from "@/lib/site";
import type { Config } from "@/lib/types";
import { BotaoOrcamento, BotaoWhatsApp } from "./orcamento/Orcamento";

export function Footer({ config }: { config: Config }) {
  const ano = new Date().getFullYear();
  return (
    <footer className="bg-preto text-branco">
      <div className="container-site grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-4">
          <Image
            src="/brand/logo-completo-branco.png"
            alt="Empório das Cortinas"
            width={904}
            height={605}
            className="h-auto w-44"
          />
          <p className="mt-8 max-w-xs text-sm leading-relaxed text-branco/60">
            Cortinas e persianas sob medida, móveis e decoração em Foz do Iguaçu. Ateliê e equipe de instalação
            próprios.
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="sobretitulo text-branco/50">Navegação</p>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm md:grid-cols-1">
            {[...NAV.flatMap((i) => [i, ...(i.filhos ?? [])]), NAV_ORCAMENTO].map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="text-branco/75 transition-colors hover:text-branco">
                  {i.nome}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-5">
          <p className="sobretitulo text-branco/50">Visite o showroom</p>
          <address className="mt-5 space-y-4 text-sm not-italic text-branco/75">
            <a href={SITE.mapsUrl} target="_blank" rel="noopener" className="flex gap-3 hover:text-branco">
              <MapPin className="mt-0.5 size-4 shrink-0 text-dourado" />
              <span>{config.endereco}</span>
            </a>
            <p className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-dourado" />
              <span className="whitespace-pre-line">{config.horario}</span>
            </p>
            <a href={`tel:+55${config.telefone.replace(/\D/g, "")}`} className="flex gap-3 hover:text-branco">
              <Phone className="mt-0.5 size-4 shrink-0 text-dourado" />
              {config.telefone}
            </a>
            <BotaoWhatsApp
              numero={config.whatsapp}
              mensagem="Olá! Vim pelo site da Empório."
              origem="rodape"
              className="flex gap-3 hover:text-branco"
            >
              <MessageCircle className="mt-0.5 size-4 shrink-0 text-dourado" />
              WhatsApp
            </BotaoWhatsApp>
            <a
              href={`https://instagram.com/${config.instagram.replace(/^@/, "")}`}
              target="_blank"
              rel="noopener"
              className="flex gap-3 hover:text-branco"
            >
              <Instagram className="mt-0.5 size-4 shrink-0 text-dourado" />
              {config.instagram}
            </a>
          </address>
          <BotaoOrcamento className="btn-branco mt-8" />
        </div>

        <div className="md:col-span-12">
          <iframe
            src={SITE.mapsEmbed}
            title="Mapa: como chegar ao showroom"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-56 w-full border-0 grayscale invert-[0.9] md:h-64"
          />
        </div>
      </div>
      <div className="border-t border-branco/10">
        <div className="container-site flex flex-col gap-2 py-6 text-xs text-branco/55 md:flex-row md:justify-between">
          <p>
            © {ano} {SITE.nomeCompleto} · Foz do Iguaçu · PR
          </p>
          <p>
            Feito por{" "}
            <a href="https://qeel.com.br" target="_blank" rel="noopener" className="hover:text-branco">
              QeelTech
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
