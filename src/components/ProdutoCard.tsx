import Link from "next/link";
import { TIPOS } from "@/lib/site";
import type { Produto } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Foto } from "./Foto";

export function SeloDisponibilidade({ disp, className }: { disp: Produto["disponibilidade"]; className?: string }) {
  if (disp !== "showroom" && disp !== "encomenda") return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em]",
        disp === "showroom" ? "bg-preto text-branco" : "border border-preto/20 bg-branco/90 text-preto",
        className,
      )}
    >
      {disp === "showroom" && <span className="size-1.5 rounded-full bg-dourado" />}
      {disp === "showroom" ? "No showroom" : "Sob encomenda"}
    </span>
  );
}

export function ProdutoCard({ produto, mostrarSelo = true }: { produto: Produto; mostrarSelo?: boolean }) {
  const href = `${TIPOS[produto.tipo].rota}/${produto.slug}`;
  const capa = produto.imagens?.[0];
  return (
    <Link href={href} className="group block">
      <div className="relative">
        <Foto
          src={capa?.url}
          alt={capa?.legenda || produto.nome}
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="aspect-[4/5] transition-transform duration-700 group-hover:scale-[1.02]"
        />
        {mostrarSelo && <SeloDisponibilidade disp={produto.disponibilidade} className="absolute left-3 top-3" />}
      </div>
      <div className="pt-4">
        {produto.categoria?.nome && <p className="sobretitulo text-[10px]">{produto.categoria.nome}</p>}
        <h3 className="mt-1.5 font-serif text-xl leading-snug md:text-2xl">{produto.nome}</h3>
        {produto.resumo && <p className="mt-1.5 line-clamp-2 text-sm text-cinza">{produto.resumo}</p>}
      </div>
    </Link>
  );
}
