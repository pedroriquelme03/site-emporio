import { ListaSobMedida } from "@/components/paginas/ListaSobMedida";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Cortinas sob medida em Foz do Iguaçu",
  descricao: "Cortinas wave, prega americana, prega macho, ilhós e blackout confeccionadas no nosso ateliê. Tecidos decorativos, tela solar e blackout, com instalação em Foz do Iguaçu.",
  caminho: "/cortinas",
});

export default function Pagina() {
  return <ListaSobMedida tipo="cortina" />;
}
