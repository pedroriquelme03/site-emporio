import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { VITRINES } from "@/lib/site";
import { FormPeca } from "../FormPeca";

export const metadata = { title: "Nova peça" };

type Props = { searchParams: Promise<{ vitrine?: string }> };

export default async function NovaPeca({ searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const sp = await searchParams;
  const vitrine = sp.vitrine === "decoracao" || sp.vitrine === "sob_medida" ? sp.vitrine : "moveis";
  const [{ data: categorias }, { data: grupos }] = await Promise.all([
    sb.from("categorias").select("id, slug, nome").order("ordem"),
    sb.from("pecas").select("grupo"),
  ]);
  return (
    <>
      <CabecalhoAdmin
        titulo="Nova peça"
        texto="Preencha os dados e salve. Em seguida, envie as fotos."
        voltar={{ href: `/admin/pecas?vitrine=${vitrine}`, nome: VITRINES[vitrine].nome }}
      />
      <FormPeca
        peca={null}
        vitrine={vitrine}
        categorias={categorias ?? []}
        grupos={[...new Set((grupos ?? []).map((g) => g.grupo).filter((g): g is string => Boolean(g)))].sort()}
      />
    </>
  );
}
