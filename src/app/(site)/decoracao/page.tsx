import { ListaPecas } from "@/components/paginas/Pecas";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Decoração em Foz do Iguaçu",
  descricao: "Vasos, luminárias e objetos de decoração à pronta entrega no nosso showroom em Foz do Iguaçu.",
  caminho: "/decoracao",
});

export default function Pagina() {
  return <ListaPecas vitrine="decoracao" />;
}
