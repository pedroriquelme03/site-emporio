import { ListaCatalogo } from "@/components/paginas/ListaCatalogo";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Móveis em Foz do Iguaçu",
  descricao: "Sofás, poltronas, mesas, cadeiras e aparadores à pronta entrega no showroom ou sob encomenda, com medidas e acabamentos personalizados em Foz do Iguaçu.",
  caminho: "/moveis",
});

export default function Pagina() {
  return <ListaCatalogo tipo="movel" />;
}
