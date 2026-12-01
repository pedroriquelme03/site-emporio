import { ListaSobMedida } from "@/components/paginas/Pecas";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Móveis sob medida em Foz do Iguaçu",
  descricao: "Poltronas, sofás e outros móveis fabricados em tamanho especial e personalizado. Escolha o modelo, as medidas e o tecido.",
  caminho: "/sob-medida",
});

export default function Pagina() {
  return <ListaSobMedida />;
}
