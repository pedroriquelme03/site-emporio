import { ListaModelos } from "@/components/paginas/Modelos";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Persianas sob medida em Foz do Iguaçu",
  descricao: "Persianas sob medida em Foz do Iguaçu: rolô, double vision e outros modelos, com tela solar ou blackout, acionamento manual ou motorizado e instalação com equipe própria.",
  caminho: "/persianas",
});

export default function Pagina() {
  return <ListaModelos categoria="persianas" />;
}
