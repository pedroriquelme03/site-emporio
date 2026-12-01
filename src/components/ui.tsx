import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { absUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

export function TituloSecao({
  sobretitulo,
  titulo,
  texto,
  centro = false,
  claro = false,
  as: Tag = "h2",
  className,
}: {
  sobretitulo?: string;
  titulo: React.ReactNode;
  texto?: React.ReactNode;
  centro?: boolean;
  claro?: boolean;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", centro && "mx-auto text-center", className)}>
      {sobretitulo && (
        <div className={cn("mb-5 flex items-center gap-4", centro && "justify-center")}>
          <span className="filete" />
          <p className={cn("sobretitulo", claro && "text-branco/60")}>{sobretitulo}</p>
        </div>
      )}
      <Tag className={cn("text-4xl md:text-5xl lg:text-[3.5rem]", claro ? "text-branco" : "text-preto")}>{titulo}</Tag>
      {texto && (
        <div className={cn("mt-6 text-[17px] leading-relaxed", claro ? "text-branco/70" : "text-cinza")}>{texto}</div>
      )}
    </div>
  );
}

/** Cabeçalho escuro das páginas internas */
export function CabecalhoPagina({
  sobretitulo,
  titulo,
  texto,
  children,
}: {
  sobretitulo?: string;
  titulo: React.ReactNode;
  texto?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="bg-preto pb-16 pt-36 text-branco md:pb-24 md:pt-44">
      <div className="container-site">
        <TituloSecao as="h1" sobretitulo={sobretitulo} titulo={titulo} texto={texto} claro />
        {children}
      </div>
    </section>
  );
}

export type Migalha = { nome: string; href: string };

export function Migalhas({ itens, claro = false }: { itens: Migalha[]; claro?: boolean }) {
  return (
    <nav aria-label="Você está em" className="mb-8">
      <ol className={cn("flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.18em]", claro ? "text-branco/55" : "text-cinza")}>
        {itens.map((m, i) => (
          <li key={m.href} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3" />}
            {i < itens.length - 1 ? (
              <Link href={m.href} className={claro ? "hover:text-branco" : "hover:text-preto"}>
                {m.nome}
              </Link>
            ) : (
              <span aria-current="page" className={claro ? "text-branco/85" : "text-preto"}>
                {m.nome}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function migalhasJsonLd(itens: Migalha[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: itens.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.nome, item: absUrl(m.href) })),
  };
}

export function JsonLd({ dados }: { dados: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(dados).replace(/</g, "\\u003c") }}
    />
  );
}

export function Prosa({ html, className }: { html: string; className?: string }) {
  return <div className={cn("prosa", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Vazio({ titulo, texto, children }: { titulo: string; texto?: string; children?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-linha px-6 py-16 text-center">
      <p className="font-serif text-2xl">{titulo}</p>
      {texto && <p className="mx-auto mt-3 max-w-md text-cinza">{texto}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
