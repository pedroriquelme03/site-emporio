import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { VITRINES } from "@/lib/site";
import { FormModelo } from "../FormModelo";

export const metadata = { title: "Novo modelo" };

type Props = { searchParams: Promise<{ categoria?: string }> };

export default async function NovoModelo({ searchParams }: Props) {
  const { sb } = await exigirAdmin();
  const categoria = (await searchParams).categoria === "persianas" ? "persianas" : "cortinas";
  const [{ data: cat }, { data: tecidos }, { data: acionamentos }] = await Promise.all([
    sb.from("categorias").select("id").eq("slug", categoria).single(),
    sb.from("tecidos").select("id, nome, explicacao").order("ordem"),
    sb.from("acionamentos").select("id, nome, explicacao").order("ordem"),
  ]);
  return (
    <>
      <CabecalhoAdmin
        titulo={`Novo modelo de ${VITRINES[categoria].nome.toLowerCase()}`}
        texto="Preencha os dados e salve. Em seguida, a tela de fotos abre para você enviar as imagens."
        voltar={{ href: `/admin/modelos?categoria=${categoria}`, nome: VITRINES[categoria].nome }}
      />
      <FormModelo modelo={null} categoriaId={cat?.id ?? ""} tecidos={tecidos ?? []} acionamentos={acionamentos ?? []} />
    </>
  );
}
