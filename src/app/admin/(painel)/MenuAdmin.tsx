"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

const ITENS = [
  { nome: "Início", href: "/admin", soAdmin: true },
  { nome: "Leads", href: "/admin/leads", soAdmin: true },
  { nome: "Cortinas", href: "/admin/modelos?categoria=cortinas", soAdmin: true },
  { nome: "Persianas", href: "/admin/modelos?categoria=persianas", soAdmin: true },
  { nome: "Móveis", href: "/admin/pecas?vitrine=moveis", soAdmin: true },
  { nome: "Decoração", href: "/admin/pecas?vitrine=decoracao", soAdmin: true },
  { nome: "Sob medida", href: "/admin/pecas?vitrine=sob_medida", soAdmin: true },
  { nome: "Tecidos e acionamentos", href: "/admin/tecidos", soAdmin: true },
  { nome: "Serviços", href: "/admin/servicos", soAdmin: true },
  { nome: "Blog", href: "/admin/blog", soAdmin: false },
  { nome: "Textos do site", href: "/admin/textos", soAdmin: true },
  { nome: "Fotos do site", href: "/admin/fotos", soAdmin: true },
];

function Itens({ papel }: { papel: "admin" | "editor" }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const ativo = (href: string) => {
    const [path, query] = href.split("?");
    if (query) {
      const [k, v] = query.split("=");
      return pathname.startsWith(path) && params.get(k) === v;
    }
    return path === "/admin" ? pathname === "/admin" : pathname.startsWith(path);
  };
  return (
    <>
      {ITENS.filter((i) => papel === "admin" || !i.soAdmin).map((i) => (
        <Link
          key={i.href}
          href={i.href}
          className={cn(
            "shrink-0 px-3 py-2 text-sm transition-colors lg:block lg:px-6 lg:py-2.5",
            ativo(i.href) ? "bg-branco/10 text-branco lg:border-l-2 lg:border-dourado" : "text-branco/60 hover:text-branco",
          )}
        >
          {i.nome}
        </Link>
      ))}
    </>
  );
}

export function MenuAdmin({ papel }: { papel: "admin" | "editor" }) {
  return (
    <nav className="sem-barra flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:flex-1 lg:overflow-y-auto lg:px-0 lg:pb-0">
      <Suspense>
        <Itens papel={papel} />
      </Suspense>
    </nav>
  );
}
