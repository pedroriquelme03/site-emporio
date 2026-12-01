import { ListaPecas } from "@/components/paginas/Pecas";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Móveis à pronta entrega em Foz do Iguaçu",
  descricao: "Sofás, poltronas, mesas, aparadores e mais no nosso showroom em Foz do Iguaçu. Peças à pronta entrega para ver de perto.",
  caminho: "/moveis",
});

export default function Pagina() {
  return <ListaPecas vitrine="moveis" />;
}
