import Image from "next/image";
import Link from "next/link";
import { Hand, Moon, Sparkles, Sun, Zap, type LucideIcon } from "lucide-react";
import { rotaPeca, VITRINES } from "@/lib/site";
import type { Acionamento, Modelo, Peca, Tecido } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Foto } from "./Foto";
import { Migalhas, TituloSecao, type Migalha } from "./ui";

const ICONES: Record<string, LucideIcon> = { sun: Sun, moon: Moon, sparkles: Sparkles, hand: Hand, zap: Zap };

/** Topo escuro das vitrines, com foto de fundo opcional. */
export function CabecalhoVitrine({
  migalhas,
  sobretitulo,
  titulo,
  texto,
  foto,
  children,
}: {
  migalhas: Migalha[];
  sobretitulo?: string;
  titulo: React.ReactNode;
  texto?: React.ReactNode;
  foto?: { url: string; alt: string } | null;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-preto pb-16 pt-36 text-branco md:pb-24 md:pt-44">
      {foto && (
        <>
          <Image src={foto.url} alt={foto.alt} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/30" />
        </>
      )}
      <div className="container-site relative">
        <Migalhas itens={migalhas} claro />
        <TituloSecao as="h1" claro sobretitulo={sobretitulo} titulo={titulo} texto={texto} />
        {children}
      </div>
    </section>
  );
}

/** Cartão de modelo de cortina ou persiana: foto (de preferência ambientada), nome e descrição curta. */
export function CartaoModelo({ modelo, prioridade = false }: { modelo: Modelo; prioridade?: boolean }) {
  const rota = modelo.categoria_slug === "persianas" ? VITRINES.persianas.rota : VITRINES.cortinas.rota;
  return (
    <Link href={`${rota}/${modelo.slug}`} className="group block">
      <div className="overflow-hidden">
        <Foto
          src={modelo.capa?.url}
          alt={modelo.capa?.alt || modelo.nome}
          priority={prioridade}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/5] transition-transform duration-700 group-hover:scale-[1.03]"
          rotulo="Foto em breve"
        />
      </div>
      <h3 className="mt-5 text-2xl md:text-3xl">{modelo.nome}</h3>
      {modelo.descricao_curta && <p className="mt-2 text-[15px] leading-relaxed text-cinza">{modelo.descricao_curta}</p>}
      <span className="link-sublinhado mt-4 text-preto">Ver modelo</span>
    </Link>
  );
}

/** Cartão de peça (móveis, decoração, sob medida): foto, nome e dimensões. Sem preço. */
export function CartaoPeca({ peca, prioridade = false }: { peca: Peca; prioridade?: boolean }) {
  return (
    <Link href={rotaPeca(peca.slug)} className="group block">
      <div className="overflow-hidden bg-gelo">
        <Foto
          src={peca.capa?.url}
          alt={peca.capa?.alt || peca.nome}
          priority={prioridade}
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="aspect-square transition-transform duration-700 group-hover:scale-[1.03]"
          rotulo="Foto em breve"
        />
      </div>
      <div className="pt-4">
        {peca.grupo && <p className="sobretitulo text-[10px]">{peca.grupo}</p>}
        <h3 className="mt-1.5 font-serif text-xl leading-snug md:text-2xl">{peca.nome}</h3>
        {peca.dimensoes && <p className="mt-1 text-sm text-cinza">{peca.dimensoes}</p>}
      </div>
    </Link>
  );
}

export function GradeModelos({ modelos }: { modelos: Modelo[] }) {
  return (
    <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
      {modelos.map((m, i) => (
        <CartaoModelo key={m.id} modelo={m} prioridade={i < 3} />
      ))}
    </div>
  );
}

export function GradePecas({ pecas, className }: { pecas: Peca[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4", className)}>
      {pecas.map((p, i) => (
        <CartaoPeca key={p.id} peca={p} prioridade={i < 4} />
      ))}
    </div>
  );
}

/** "Entenda os tecidos": o cliente entende sozinho a diferença entre decorativo, tela solar e blackout. */
export function EntendaTecidos({ tecidos, observacoes }: { tecidos: Tecido[]; observacoes?: Record<string, string | null> }) {
  if (!tecidos.length) return null;
  return (
    <div className="grid gap-px bg-linha md:grid-cols-3">
      {tecidos.map((t) => {
        const Icone = ICONES[t.icone ?? ""] ?? Sparkles;
        const obs = observacoes?.[t.id];
        return (
          <article key={t.id} className="bg-branco p-8 md:p-10">
            <Icone className="size-6 text-dourado" strokeWidth={1.25} aria-hidden="true" />
            <h3 className="mt-6 text-3xl">{t.nome}</h3>
            {t.explicacao && <p className="mt-4 leading-relaxed text-cinza">{t.explicacao}</p>}
            {obs && <p className="mt-5 border-t border-linha pt-4 text-sm text-preto">{obs}</p>}
          </article>
        );
      })}
    </div>
  );
}

/** Acionamento manual ou motorizado. */
export function BlocoAcionamento({ acionamentos, observacoes }: { acionamentos: Acionamento[]; observacoes?: Record<string, string | null> }) {
  if (!acionamentos.length) return null;
  return (
    <div className="grid gap-8 md:grid-cols-2">
      {acionamentos.map((a) => {
        const Icone = a.slug === "motorizado" ? Zap : Hand;
        const obs = observacoes?.[a.id];
        return (
          <article key={a.id} className="flex gap-6 border-t border-preto pt-6">
            <Icone className="mt-1 size-6 shrink-0 text-dourado" strokeWidth={1.25} aria-hidden="true" />
            <div>
              <h3 className="text-3xl">{a.nome}</h3>
              {a.explicacao && <p className="mt-3 leading-relaxed text-cinza">{a.explicacao}</p>}
              {obs && <p className="mt-3 text-sm text-preto">{obs}</p>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
