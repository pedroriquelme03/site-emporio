import Image from "next/image";
import { BlocoOrcamento } from "@/components/BlocoOrcamento";
import { ProdutoCard } from "@/components/ProdutoCard";
import { JsonLd, Migalhas, migalhasJsonLd, TituloSecao, Vazio } from "@/components/ui";
import { ACIONAMENTOS, TIPOS_TECIDO } from "@/lib/conteudo";
import { getFotosSite, getOpcoes, getProdutos } from "@/lib/data";
import { TIPOS } from "@/lib/site";
import type { Opcao } from "@/lib/types";

/** Página de listagem de cortinas ou persianas (produtos sob medida). */
export async function ListaSobMedida({ tipo }: { tipo: "cortina" | "persiana" }) {
  const info = TIPOS[tipo];
  const [modelos, opcoes, fotos] = await Promise.all([
    getProdutos(tipo),
    getOpcoes(["tecido", "material", "acionamento", "prega"]),
    getFotosSite(),
  ]);
  const banner = fotos[`${tipo === "cortina" ? "cortinas" : "persianas"}-banner`];
  const pregas = opcoes.filter((o) => o.grupo === "prega");
  const materiais = opcoes.filter((o) => o.grupo === "material");
  const migalhas = [
    { nome: "Home", href: "/" },
    { nome: "Produtos", href: "/produtos" },
    { nome: info.plural, href: info.rota },
  ];

  return (
    <>
      <section className="relative bg-preto pb-16 pt-36 text-branco md:pb-24 md:pt-44">
        {banner && (
          <>
            <Image src={banner.url} alt={banner.alt || info.plural} fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-black/55" />
          </>
        )}
        <div className="container-site relative">
          <Migalhas itens={migalhas} claro />
          <TituloSecao
            as="h1"
            claro
            sobretitulo="Sob medida em Foz do Iguaçu"
            titulo={tipo === "cortina" ? "Cortinas sob medida" : "Persianas sob medida"}
            texto={
              tipo === "cortina"
                ? "Confeccionadas no nosso ateliê, com o tecido, a prega e o acionamento ideais para cada ambiente. Medição, produção e instalação feitas pela nossa equipe."
                : "Controle de luz, privacidade e conforto térmico com persianas feitas sob medida para cada janela, com acionamento manual ou motorizado."
            }
          />
          <a href="#orcamento" className="btn-branco mt-10">
            Solicitar orçamento
          </a>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-site">
          <TituloSecao sobretitulo="Modelos" titulo={`Escolha o modelo de ${tipo === "cortina" ? "cortina" : "persiana"}`} />
          {modelos.length ? (
            <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
              {modelos.map((m) => (
                <ProdutoCard key={m.id} produto={m} mostrarSelo={false} />
              ))}
            </div>
          ) : (
            <Vazio titulo="Modelos em cadastro" texto="Fale com a gente para conhecer todas as opções." />
          )}
        </div>
      </section>

      <GuiaTecidos opcoes={opcoes.filter((o) => o.grupo === "tecido")} />

      {tipo === "cortina" && pregas.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container-site">
            <TituloSecao sobretitulo="Acabamento" titulo="Modelos de prega" texto="A prega define o caimento e o estilo da cortina." />
            <CardsOpcoes opcoes={pregas} />
          </div>
        </section>
      )}

      {tipo === "persiana" && materiais.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container-site">
            <TituloSecao sobretitulo="Lâminas" titulo="Materiais das persianas de lâminas" />
            <CardsOpcoes opcoes={materiais} />
          </div>
        </section>
      )}

      <SecaoAcionamentos />

      <BlocoOrcamento categoria={tipo} origem={`lista-${tipo}`} />
      <JsonLd dados={migalhasJsonLd(migalhas)} />
    </>
  );
}

export function GuiaTecidos({ opcoes }: { opcoes: Opcao[] }) {
  const subtipos = Object.keys(TIPOS_TECIDO).filter((s) => !opcoes.length || opcoes.some((o) => o.subtipo === s));
  if (!subtipos.length) return null;
  return (
    <section className="bg-gelo py-20 md:py-28">
      <div className="container-site">
        <TituloSecao
          sobretitulo="Tecidos"
          titulo="Decorativo, tela solar ou blackout?"
          texto="Cada tipo de tecido tem uma função. Muitas vezes a melhor solução combina dois deles na mesma janela."
        />
        <div className="mt-12 grid gap-px bg-linha md:grid-cols-3">
          {subtipos.map((s) => {
            const lista = opcoes.filter((o) => o.subtipo === s);
            return (
              <div key={s} className="bg-branco p-8 md:p-10">
                <h3 className="text-3xl">{TIPOS_TECIDO[s].nome}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-cinza">{TIPOS_TECIDO[s].texto}</p>
                {lista.length > 0 && (
                  <ul className="mt-6 space-y-3 border-t border-linha pt-6">
                    {lista.map((o) => (
                      <li key={o.id}>
                        <p className="text-sm font-medium">{o.nome}</p>
                        {o.descricao && <p className="mt-1 text-sm text-cinza">{o.descricao}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CardsOpcoes({ opcoes }: { opcoes: Opcao[] }) {
  return (
    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {opcoes.map((o) => (
        <div key={o.id} className="border-t border-preto pt-5">
          {o.imagem_url && (
            <div className="relative mb-5 aspect-square bg-gelo">
              <Image src={o.imagem_url} alt={o.nome} fill sizes="(min-width: 1280px) 20vw, 50vw" className="object-cover" />
            </div>
          )}
          <h3 className="text-2xl">{o.nome}</h3>
          {o.descricao && <p className="mt-2 text-sm leading-relaxed text-cinza">{o.descricao}</p>}
        </div>
      ))}
    </div>
  );
}

export function SecaoAcionamentos({ opcoes }: { opcoes?: Opcao[] }) {
  const tipos = opcoes ? Object.keys(ACIONAMENTOS).filter((t) => opcoes.some((o) => o.subtipo === t)) : Object.keys(ACIONAMENTOS);
  if (!tipos.length) return null;
  return (
    <section className="border-t border-linha py-20 md:py-28">
      <div className="container-site grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <TituloSecao sobretitulo="Acionamento" titulo="Manual ou motorizado" />
        </div>
        <div className="grid gap-10 md:grid-cols-2 lg:col-span-8">
          {tipos.map((t) => (
            <div key={t}>
              <h3 className="text-3xl">{ACIONAMENTOS[t].nome}</h3>
              <p className="mt-3 leading-relaxed text-cinza">{ACIONAMENTOS[t].texto}</p>
              {opcoes && (
                <ul className="mt-5 space-y-2 text-sm">
                  {opcoes
                    .filter((o) => o.subtipo === t)
                    .map((o) => (
                      <li key={o.id} className="flex gap-3">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-dourado" />
                        <span>
                          <strong className="font-medium">{o.nome}.</strong> <span className="text-cinza">{o.descricao}</span>
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
