import { ListaSobMedida } from "@/components/paginas/ListaSobMedida";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Persianas em Foz do Iguaçu",
  descricao: "Persianas rolô, double vision, romana, painel, horizontal, vertical e celular sob medida, com acionamento manual ou motorizado. Orçamento e instalação em Foz do Iguaçu.",
  caminho: "/persianas",
});

export default function Pagina() {
  return <ListaSobMedida tipo="persiana" />;
}
