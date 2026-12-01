import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Foto } from "@/components/Foto";
import { CabecalhoPagina, TituloSecao, Vazio } from "@/components/ui";
import { getFotosSite, getServicos } from "@/lib/data";
import { meta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Lavagem, manutenção e instalação de cortinas e persianas",
  descricao:
    "Lavagem e higienização de cortinas, manutenção de cortinas e persianas, instalação e motorização em Foz do Iguaçu, com equipe própria.",
  caminho: "/servicos",
});

export default async function Servicos() {
  const [servicos, fotos] = await Promise.all([getServicos(), getFotosSite()]);
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Serviços"
        titulo="Cuidado completo com cortinas e persianas."
        texto="Da instalação à manutenção, lavagem e motorização, tudo com a nossa equipe própria."
      />
      <section className="py-20 md:py-28">
        <div className="container-site">
          {servicos.length ? (
            <div className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
              {servicos.map((s) => (
                <Link key={s.id} href={`/servicos/${s.slug}`} className="group">
                  <Foto src={s.imagem_url} alt={s.nome} rotulo={s.nome} sizes="(min-width: 1024px) 33vw, 50vw" className="aspect-[4/3]" />
                  <h2 className="mt-6 text-3xl">{s.nome}</h2>
                  <p className="mt-3 text-cinza">{s.resumo}</p>
                  <span className="link-sublinhado mt-5">
                    Saiba mais <ArrowRight className="size-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <Vazio titulo="Serviços em cadastro" />
          )}
        </div>
      </section>

      <section className="bg-gelo py-20 md:py-28">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <Foto src={fotos["equipe-instalacao"]?.url} alt={fotos["equipe-instalacao"]?.alt || "Equipe de instalação uniformizada"} rotulo="Equipe de instalação" className="aspect-[4/3]" />
          <TituloSecao
            sobretitulo="Equipe própria"
            titulo="Quem instala é quem conhece o produto."
            texto="Nossos instaladores são da casa, uniformizados e treinados. Cuidam do seu ambiente, deixam tudo limpo e conferem cada detalhe antes de ir embora."
          />
        </div>
      </section>

      <BlocoOrcamento titulo="Solicite um serviço" categoria="servico" origem="lista-servicos" />
    </>
  );
}
