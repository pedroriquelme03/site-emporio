import Link from "next/link";
import { cn } from "@/lib/utils";

export function CabecalhoAdmin({
  titulo,
  texto,
  voltar,
  children,
}: {
  titulo: string;
  texto?: React.ReactNode;
  voltar?: { href: string; nome: string };
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {voltar && (
          <Link href={voltar.href} className="mb-3 inline-block text-sm text-cinza hover:text-preto">
            ← {voltar.nome}
          </Link>
        )}
        <h1 className="text-4xl">{titulo}</h1>
        {texto && <div className="mt-2 max-w-2xl text-sm text-cinza">{texto}</div>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function Cartao({ titulo, children, className }: { titulo?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("bg-branco p-5 md:p-7", className)}>
      {titulo && <h2 className="mb-5 font-sans text-[12px] font-medium uppercase tracking-[0.2em] text-cinza">{titulo}</h2>}
      {children}
    </section>
  );
}

export function Campo({
  rotulo,
  nome,
  valor,
  tipo = "text",
  dica,
  obrigatorio,
  placeholder,
  className,
  maxLength,
}: {
  rotulo: string;
  nome: string;
  valor?: string | number | null;
  tipo?: string;
  dica?: string;
  obrigatorio?: boolean;
  placeholder?: string;
  className?: string;
  maxLength?: number;
}) {
  return (
    <div className={className}>
      <label htmlFor={nome} className="rotulo">
        {rotulo}
      </label>
      <input
        id={nome}
        name={nome}
        type={tipo}
        defaultValue={valor ?? ""}
        required={obrigatorio}
        placeholder={placeholder}
        maxLength={maxLength}
        className="campo"
      />
      {dica && <p className="mt-1.5 text-xs text-cinza">{dica}</p>}
    </div>
  );
}

export function AreaTexto({
  rotulo,
  nome,
  valor,
  dica,
  linhas = 4,
  placeholder,
  className,
  maxLength,
}: {
  rotulo: string;
  nome: string;
  valor?: string | null;
  dica?: string;
  linhas?: number;
  placeholder?: string;
  className?: string;
  maxLength?: number;
}) {
  return (
    <div className={className}>
      <label htmlFor={nome} className="rotulo">
        {rotulo}
      </label>
      <textarea id={nome} name={nome} defaultValue={valor ?? ""} rows={linhas} placeholder={placeholder} maxLength={maxLength} className="campo resize-y" />
      {dica && <p className="mt-1.5 text-xs text-cinza">{dica}</p>}
    </div>
  );
}

export function Caixa({ rotulo, nome, marcado, dica }: { rotulo: string; nome: string; marcado?: boolean; dica?: string }) {
  return (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" name={nome} defaultChecked={marcado} className="mt-0.5 size-4 accent-preto" />
      <span>
        {rotulo}
        {dica && <span className="block text-xs text-cinza">{dica}</span>}
      </span>
    </label>
  );
}

export function Selecao({
  rotulo,
  nome,
  valor,
  opcoes,
  className,
}: {
  rotulo: string;
  nome: string;
  valor?: string | null;
  opcoes: { valor: string; nome: string }[];
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={nome} className="rotulo">
        {rotulo}
      </label>
      <select id={nome} name={nome} defaultValue={valor ?? ""} className="campo">
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.nome}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Campos de SEO com contador de caracteres e prévia do Google. */
export function CamposSeo({ titulo, descricao, dica }: { titulo?: string | null; descricao?: string | null; dica?: string }) {
  return (
    <div className="grid gap-5">
      <Campo rotulo="Título no Google (até 60 caracteres)" nome="seo_titulo" valor={titulo} maxLength={70} dica={dica ?? "Deixe em branco para usar o nome automaticamente."} />
      <AreaTexto rotulo="Descrição no Google (até 160 caracteres)" nome="seo_descricao" valor={descricao} linhas={2} maxLength={180} />
    </div>
  );
}

export const DISPONIBILIDADES = [
  { valor: "showroom", nome: "No showroom (pronta entrega)" },
  { valor: "encomenda", nome: "Sob encomenda" },
  { valor: "vendido", nome: "Vendido (some do site)" },
  { valor: "oculto", nome: "Oculto (rascunho)" },
];

export const STATUS_LEAD = [
  { valor: "novo", nome: "Novo" },
  { valor: "em_atendimento", nome: "Em atendimento" },
  { valor: "orcamento_enviado", nome: "Orçamento enviado" },
  { valor: "fechado", nome: "Fechado" },
  { valor: "perdido", nome: "Perdido" },
];
