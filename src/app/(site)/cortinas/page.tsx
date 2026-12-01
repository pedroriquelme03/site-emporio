import { ListaModelos } from "@/components/paginas/Modelos";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Cortinas sob medida em Foz do Iguaçu",
  descricao: "Loja de cortinas em Foz do Iguaçu: modelos sob medida feitos no nosso ateliê, com tecidos decorativos, tela solar e blackout e instalação com equipe própria.",
  caminho: "/cortinas",
});

export default function Pagina() {
  return <ListaModelos categoria="cortinas" />;
}
