import Image from "next/image";
import { cn } from "@/lib/utils";
import { Monograma } from "./Logo";

/**
 * Foto com espaço reservado. Se não houver imagem, mostra um fundo neutro com o monograma,
 * para o layout não quebrar enquanto as fotos reais não chegam.
 */
export function Foto({
  src,
  alt,
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  escuro = false,
  rotulo,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  escuro?: boolean;
  rotulo?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden", escuro ? "bg-grafite" : "bg-gelo", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex flex-col items-center gap-3 opacity-25">
            <Monograma claro={escuro} className="h-12" />
            {rotulo && (
              <span className={cn("text-[10px] uppercase tracking-[0.3em]", escuro ? "text-branco" : "text-preto")}>
                {rotulo}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
