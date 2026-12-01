import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Logo horizontal: monograma + "EMPÓRIO / DAS CORTINAS" */
export function Logo({ claro = false, className }: { claro?: boolean; className?: string }) {
  const cor = claro ? "branco" : "preto";
  return (
    <Link href="/" aria-label="Empório das Cortinas, página inicial" className={cn("flex items-center gap-4", className)}>
      <Image
        src={`/brand/monograma-${cor}.png`}
        alt=""
        width={744}
        height={1048}
        priority
        className="h-9 w-auto md:h-10"
      />
      <Image
        src={`/brand/wordmark-${cor}.png`}
        alt="Empório das Cortinas"
        width={904}
        height={246}
        priority
        className="h-7 w-auto md:h-8"
      />
    </Link>
  );
}

export function Monograma({ claro = false, className }: { claro?: boolean; className?: string }) {
  return (
    <Image
      src={`/brand/monograma-${claro ? "branco" : "preto"}.png`}
      alt=""
      width={744}
      height={1048}
      className={cn("h-10 w-auto", className)}
    />
  );
}
