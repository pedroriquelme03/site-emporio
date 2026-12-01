import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SelectAoVivo } from "@/components/admin/widgets";
import { CabecalhoAdmin, DISPONIBILIDADES } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { TIPOS, type Tipo } from "@/lib/site";
import { alterarDisponibilidade } from "../acoes";

export const metadata = { title: "Produtos" };

type Props = { searchParams: Promise<{ tipo?: string; q?: string; disp?: string; cat?: string }> };

export default async function ListaProdutos({ searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const f = await searchParams;
  const tipo = f.tipo as Tipo;
  if (!TIPOS[tipo]) redirect("/admin/produtos?tipo=movel");

  let q = sb
    .from("produtos")
    .select("id, nome, slug, codigo, disponibilidade, destaque, ordem, categoria:categorias(nome), produto_imagens(url, ordem)")
    .eq("tipo", tipo)
    .order("ordem")
    .order("nome");
  if (f.disp) q = q.eq("disponibilidade", f.disp);
  if (f.cat) q = q.eq("categoria_id", f.cat);
  if (f.q) q = q.or(`nome.ilike.%${f.q.replace(/[%,()]/g, "")}%,codigo.ilike.%${f.q.replace(/[%,()]/g, "")}%`);
  const [{ data }, { data: cats }] = await Promise.all([q, sb.from("categorias").select("id, nome").eq("tipo", tipo).order("ordem")]);

  type Linha = {
    id: string;
    nome: string;
    slug: string;
    codigo: string | null;
    disponibilidade: string;
    destaque: boolean;
    categoria: { nome: string } | null;
    produto_imagens: { url: string; ordem: number }[];
  };
  const lista = (data as unknown as Linha[]) ?? [];
  const sobMedida = tipo === "cortina" || tipo === "persiana";

  return (
    <>
      <CabecalhoAdmin
        titulo={TIPOS[tipo].plural}
        texto={
          sobMedida
            ? "Modelos vendidos sob medida. Cada modelo tem página própria com galeria, tecidos e acionamentos."
            : "Marque como “Vendido” para tirar a peça do site sem apagar o cadastro."
        }
      >
        <Link href={`/admin/produtos/novo?tipo=${tipo}`} className="btn-preto px-5 py-2.5">
          + Novo {sobMedida ? "modelo" : "produto"}
        </Link>
      </CabecalhoAdmin>

      <form className="mb-6 grid gap-3 bg-branco p-4 sm:grid-cols-4">
        <input type="hidden" name="tipo" value={tipo} />
        <input name="q" defaultValue={f.q} placeholder="Buscar nome ou código" className="campo py-2 text-sm sm:col-span-2" />
        <select name="disp" defaultValue={f.disp ?? ""} className="campo py-2 text-sm">
          <option value="">Toda disponibilidade</option>
          {DISPONIBILIDADES.map((d) => (
            <option key={d.valor} value={d.valor}>
              {d.nome}
            </option>
          ))}
        </select>
        <select name="cat" defaultValue={f.cat ?? ""} className="campo py-2 text-sm">
          <option value="">Todas as categorias</option>
          {(cats ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        <div className="flex gap-3 sm:col-span-4">
          <button className="btn-preto px-5 py-2.5">Filtrar</button>
          <Link href={`/admin/produtos?tipo=${tipo}`} className="btn-contorno px-5 py-2.5">
            Limpar
          </Link>
          <p className="ml-auto self-center text-sm text-cinza">{lista.length} itens</p>
        </div>
      </form>

      <ul className="divide-y divide-linha bg-branco">
        {lista.map((p) => {
          const capa = [...p.produto_imagens].sort((a, b) => a.ordem - b.ordem)[0];
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="relative size-16 shrink-0 bg-gelo">
                {capa && <Image src={capa.url} alt="" fill sizes="64px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/produtos/${p.id}`} className="font-medium hover:underline">
                  {p.nome}
                </Link>
                <p className="text-xs text-cinza">
                  {[p.codigo, p.categoria?.nome, p.destaque && "★ destaque", !p.produto_imagens.length && "sem fotos"].filter(Boolean).join(" · ")}
                </p>
              </div>
              <SelectAoVivo valor={p.disponibilidade} opcoes={DISPONIBILIDADES} onMudar={alterarDisponibilidade.bind(null, p.id)} />
              <div className="flex gap-4 text-sm">
                <Link href={`/admin/produtos/${p.id}`} className="underline">
                  Editar
                </Link>
                {(p.disponibilidade === "showroom" || p.disponibilidade === "encomenda") && (
                  <a href={`${TIPOS[tipo].rota}/${p.slug}`} target="_blank" className="text-cinza underline">
                    Ver
                  </a>
                )}
              </div>
            </li>
          );
        })}
        {!lista.length && <li className="p-8 text-center text-cinza">Nenhum item cadastrado.</li>}
      </ul>
    </>
  );
}
