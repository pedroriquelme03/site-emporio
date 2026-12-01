import { AtalhosCategorias } from "@/components/Atalhos";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { CabecalhoPagina } from "@/components/ui";
import { getFotosSite } from "@/lib/data";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Produtos: cortinas, persianas, móveis e decoração",
  descricao: "Cortinas e persianas sob medida, móveis à pronta entrega e sob medida e decoração, no showroom em Foz do Iguaçu.",
  caminho: "/produtos",
});

export default async function Produtos() {
  const fotos = await getFotosSite();
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Produtos"
        titulo="Tudo para vestir a sua casa"
        texto="Cortinas e persianas feitas sob medida, móveis do showroom ou no tamanho que você precisa, e decoração para fechar o projeto."
      />
      <section className="secao">
        <div className="container-site">
          <AtalhosCategorias fotos={fotos} />
        </div>
      </section>
      <BlocoOrcamento />
    </>
  );
}
