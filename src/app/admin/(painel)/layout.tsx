import Image from "next/image";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { exigirEquipe } from "@/lib/admin";
import { sair } from "./acoes";
import { MenuAdmin } from "./MenuAdmin";

export const dynamic = "force-dynamic";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const { papel, nome } = await exigirEquipe();
  return (
    <div className="lg:flex">
      <aside className="bg-preto text-branco lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex items-center justify-between gap-4 px-5 py-4 lg:block lg:px-6 lg:py-8">
          <Link href="/admin" className="block">
            <Image src="/brand/logo-completo-branco.png" alt="Empório das Cortinas" width={904} height={605} className="h-auto w-24 lg:w-32" priority />
          </Link>
          <p className="text-[11px] text-branco/50 lg:mt-6">
            {nome}
            <span className="ml-2 border border-branco/20 px-1.5 py-0.5 uppercase tracking-wider">{papel}</span>
          </p>
        </div>
        <MenuAdmin papel={papel} />
        <div className="hidden space-y-1 border-t border-branco/10 p-4 lg:block">
          <a href="/" target="_blank" className="flex items-center gap-2 px-2 py-2 text-sm text-branco/60 hover:text-branco">
            <ExternalLink className="size-4" /> Ver site
          </a>
          <form action={sair}>
            <button type="submit" className="flex w-full items-center gap-2 px-2 py-2 text-sm text-branco/60 hover:text-branco">
              <LogOut className="size-4" /> Sair
            </button>
          </form>
        </div>
      </aside>
      <div className="min-w-0 flex-1 lg:ml-64">
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">{children}</div>
        <form action={sair} className="px-4 pb-10 lg:hidden">
          <button type="submit" className="text-sm text-cinza underline">
            Sair do painel
          </button>
        </form>
      </div>
    </div>
  );
}
