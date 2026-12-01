import Link from "next/link";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { Foto } from "@/components/Foto";
import { CabecalhoPagina, JsonLd, TituloSecao } from "@/components/ui";
import { getFotosSite } from "@/lib/data";
import { meta } from "@/lib/seo";
import { whatsappLink } from "@/lib/site";

export const revalidate = 300;

export const metadata = meta({
  titulo: "Garantias e pós-venda",
  descricao:
    "Garantia e atendimento pós-venda da Empório das Cortinas em Foz do Iguaçu: cobertura de produtos e instalação, como acionar e manutenção.",
  caminho: "/garantias",
});

// Ajuste prazos e regras aqui quando a loja definir os textos oficiais.
const GARANTIAS = [
  {
    titulo: "Produtos sob medida",
    texto:
      "Cortinas e persianas têm garantia contra defeitos de fabricação e de confecção. O prazo de cada produto é informado por escrito no seu orçamento.",
  },
  {
    titulo: "Instalação",
    texto:
      "A instalação feita pela nossa equipe tem garantia de serviço. Se algo se soltar ou desalinhar por falha de instalação, voltamos para corrigir.",
  },
  {
    titulo: "Motores e mecanismos",
    texto:
      "Motores, controles e mecanismos seguem a garantia do fabricante, e nós cuidamos do atendimento e da troca, sem você precisar falar com terceiros.",
  },
  {
    titulo: "Móveis e decoração",
    texto:
      "Móveis e peças de decoração têm garantia contra defeitos de fabricação conforme cada produto. As condições são informadas na compra.",
  },
];

const NAO_COBRE = [
  "Desgaste natural de uso e exposição prolongada ao sol",
  "Lavagem ou limpeza feita de forma inadequada",
  "Mau uso, quedas, umidade excessiva ou instalação por terceiros",
  "Alterações feitas por outras empresas",
];

const FAQ = [
  {
    p: "Como acionar a garantia?",
    r: "Fale com a gente pelo WhatsApp informando seu nome e o produto. Agendamos uma visita para avaliar e resolver.",
  },
  {
    p: "Vocês fazem manutenção depois da garantia?",
    r: "Sim. Fazemos manutenção, ajustes, troca de peças, lavagem e higienização a qualquer tempo.",
  },
];

export default async function Garantias() {
  const fotos = await getFotosSite();
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Garantias"
        titulo="Compromisso depois da entrega."
        texto="Quem fabrica e instala é quem dá a garantia. Você fala direto com a nossa equipe."
      />

      <section className="py-20 md:py-28">
        <div className="container-site grid gap-px bg-linha md:grid-cols-2">
          {GARANTIAS.map((g) => (
            <div key={g.titulo} className="bg-branco p-8 md:p-12">
              <span className="filete" />
              <h2 className="mt-6 text-3xl">{g.titulo}</h2>
              <p className="mt-4 leading-relaxed text-cinza">{g.texto}</p>
            </div>
          ))}
        </div>
        <div className="container-site mt-16 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl">O que a garantia não cobre</h2>
            <ul className="mt-6 space-y-3 text-cinza">
              {NAO_COBRE.map((n) => (
                <li key={n} className="flex gap-3">
                  <span className="mt-2.5 size-1 shrink-0 rounded-full bg-preto" /> {n}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-gelo p-8 md:p-10">
            <h2 className="text-3xl">Cuidados que prolongam a vida útil</h2>
            <p className="mt-4 leading-relaxed text-cinza">
              Lavagem e higienização periódicas feitas por profissionais mantêm o tecido e o mecanismo em bom estado.
              Veja os nossos{" "}
              <Link href="/servicos" className="text-preto underline decoration-dourado underline-offset-4">
                serviços de lavagem e manutenção
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="bg-preto py-20 text-branco md:py-28">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <div>
            <TituloSecao
              claro
              sobretitulo="Pós-venda"
              titulo="Estamos por perto."
              texto="Depois da instalação, seguimos disponíveis para ajustes, dúvidas de uso e manutenção. Basta chamar no WhatsApp."
            />
            <a href={whatsappLink("Olá! Preciso de atendimento pós-venda.")} target="_blank" rel="noopener" className="btn-branco mt-10">
              Atendimento pós-venda
            </a>
          </div>
          <Foto src={fotos["pos-venda"]?.url} alt={fotos["pos-venda"]?.alt || "Atendimento pós-venda"} escuro rotulo="Pós-venda" className="aspect-[4/3]" />
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-site max-w-4xl">
          <h2 className="text-4xl">Perguntas frequentes</h2>
          <div className="mt-10 divide-y divide-linha border-y border-linha">
            {FAQ.map((f) => (
              <details key={f.p} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-serif">
                  {f.p}
                  <span className="text-2xl text-dourado transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 leading-relaxed text-cinza">{f.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <BlocoOrcamento categoria="servico" origem="garantias" titulo="Precisa de manutenção?" />
      <JsonLd
        dados={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.p, acceptedAnswer: { "@type": "Answer", text: f.r } })),
        }}
      />
    </>
  );
}
