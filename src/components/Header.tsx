"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { NAV, NAV_ORCAMENTO, SITE, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);
  const [rolou, setRolou] = useState(false);
  const transparente = pathname === "/" && !rolou && !aberto;

  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setAberto(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = aberto ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [aberto]);

  const ativo = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-500",
        transparente ? "bg-gradient-to-b from-black/60 to-transparent" : "bg-preto",
      )}
    >
      <div className="container-site flex h-18 items-center justify-between gap-6 md:h-20">
        <Logo claro />

        <nav aria-label="Menu principal" className="hidden xl:block">
          <ul className="flex items-center gap-7">
            {NAV.map((item) =>
              item.filhos ? (
                <li key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-1 py-6 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors",
                      ativo(item.href) || item.filhos.some((f) => ativo(f.href)) ? "text-branco" : "text-branco/70 hover:text-branco",
                    )}
                  >
                    {item.nome}
                    <ChevronDown className="size-3 transition-transform group-hover:rotate-180" />
                  </Link>
                  <ul className="invisible absolute left-1/2 top-full w-56 -translate-x-1/2 bg-preto py-3 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    {item.filhos.map((f) => (
                      <li key={f.href}>
                        <Link
                          href={f.href}
                          className={cn(
                            "block px-6 py-2.5 text-[11px] uppercase tracking-[0.22em] transition-colors",
                            ativo(f.href) ? "text-dourado" : "text-branco/75 hover:text-branco",
                          )}
                        >
                          {f.nome}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "relative py-6 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors",
                      ativo(item.href) ? "text-branco" : "text-branco/70 hover:text-branco",
                    )}
                  >
                    {item.nome}
                    {ativo(item.href) && <span className="absolute -bottom-0 left-0 h-px w-full bg-dourado" />}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link href={NAV_ORCAMENTO.href} className="btn-contorno-claro hidden px-5 py-2.5 text-[11px] md:inline-flex">
            {NAV_ORCAMENTO.nome}
          </Link>
          <button
            type="button"
            onClick={() => setAberto((v) => !v)}
            className="-mr-2 p-2 text-branco xl:hidden"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={aberto}
          >
            {aberto ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 top-18 overflow-y-auto bg-preto transition-all duration-300 xl:hidden md:top-20",
          aberto ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav aria-label="Menu" className="container-site flex min-h-full flex-col py-8">
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn("block py-2.5 font-serif text-3xl", ativo(item.href) ? "text-branco" : "text-branco/70")}
                >
                  {item.nome}
                </Link>
                {item.filhos && (
                  <ul className="mb-2 ml-1 grid grid-cols-2 gap-x-4 border-l border-branco/15 pl-4">
                    {item.filhos.map((f) => (
                      <li key={f.href}>
                        <Link
                          href={f.href}
                          className={cn(
                            "block py-2 text-[12px] uppercase tracking-[0.2em]",
                            ativo(f.href) ? "text-dourado" : "text-branco/65",
                          )}
                        >
                          {f.nome}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-auto grid gap-3 pt-10">
            <Link href="/orcamento" className="btn-branco">
              Solicitar orçamento
            </Link>
            <a
              href={whatsappLink("Olá! Vim pelo site da Empório das Cortinas.")}
              target="_blank"
              rel="noopener"
              className="btn-contorno-claro"
            >
              WhatsApp {SITE.telefoneExibicao}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
