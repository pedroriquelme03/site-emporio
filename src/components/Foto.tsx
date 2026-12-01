import Image from "next/image";
import { Camera } from "lucide-react";
import { cn } from "@/lib/utils";
import { Monograma } from "./Logo";

/**
 * Foto com espaço reservado. Sem imagem:
 * - com `pendente`, mostra um quadro tracejado "Foto pendente: ..." (espaço que a loja precisa preencher);
 * - sem `pendente`, um fundo neutro com o monograma.
 */
export function Foto({
  src,
  alt,
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  escuro = false,
  rotulo,
  pendente,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  escuro?: boolean;
  rotulo?: string;
  pendente?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden", escuro ? "bg-grafite" : "bg-gelo", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : pendente ? (
        <div
          role="img"
          aria-label={alt}
          className={cn(
            "absolute inset-3 grid place-items-center border border-dashed text-center",
            escuro ? "border-branco/30 text-branco/60" : "border-dourado/70 text-cinza",
          )}
        >
          <span className="flex flex-col items-center gap-2 px-4 text-[11px] uppercase tracking-[0.24em]">
            <Camera className="size-5 text-dourado" strokeWidth={1.25} aria-hidden="true" />
            Foto pendente
            <span className="normal-case tracking-normal">{pendente}</span>
          </span>
        </div>
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex flex-col items-center gap-3 opacity-25">
            <Monograma claro={escuro} className="h-12" />
            {rotulo && (
              <span className={cn("text-[10px] uppercase tracking-[0.3em]", escuro ? "text-branco" : "text-preto")}>{rotulo}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
