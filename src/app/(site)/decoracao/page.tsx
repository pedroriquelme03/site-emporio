import { ListaCatalogo } from "@/components/paginas/ListaCatalogo";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Decoração em Foz do Iguaçu",
  descricao: "Vasos, esculturas, luminárias, tapetes, almofadas e objetos de decoração no showroom da Empório das Cortinas em Foz do Iguaçu.",
  caminho: "/decoracao",
});

export default function Pagina() {
  return <ListaCatalogo tipo="decoracao" />;
}
