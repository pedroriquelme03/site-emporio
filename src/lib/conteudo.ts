/** Textos institucionais reaproveitados em várias páginas. Nada aqui afirma fatos que a loja não confirmou. */

import type { ChaveFoto } from "./fotos";

/** "Como trabalhamos": o passo a passo, do primeiro contato ao pós-venda. */
export const ETAPAS: { titulo: string; texto: string; foto: ChaveFoto; rotuloFoto: string }[] = [
  {
    titulo: "Atendimento e visita técnica",
    texto:
      "Você fala com a gente pelo WhatsApp, pelo formulário ou no showroom. Depois, vamos até o local para medir, avaliar parede, forro e luz e indicar a melhor solução.",
    foto: "atendimento",
    rotuloFoto: "Foto: visita técnica",
  },
  {
    titulo: "Produção no ateliê próprio",
    texto: "As cortinas são confeccionadas no nosso ateliê, com o acabamento conferido peça por peça antes de sair.",
    foto: "atelie",
    rotuloFoto: "Foto: ateliê",
  },
  {
    titulo: "Instalação com equipe própria",
    texto: "Quem instala é a nossa equipe, uniformizada e treinada, com cuidado com o seu ambiente e limpeza ao final.",
    foto: "instaladores",
    rotuloFoto: "Foto: instaladores uniformizados",
  },
  {
    titulo: "Pós-venda e visita",
    texto: "Depois da entrega, seguimos por perto: ajustes, manutenção, lavagem e garantia com quem fez o seu produto.",
    foto: "pos-venda",
    rotuloFoto: "Foto: pós-venda",
  },
];

export const DIFERENCIAIS = [
  { titulo: "Ateliê próprio", texto: "Cortinas confeccionadas por nós, com controle de qualidade em cada costura." },
  { titulo: "Equipe própria de instalação", texto: "Instaladores uniformizados e treinados, sem terceirização." },
  { titulo: "Visita técnica", texto: "Medição e orientação no próprio ambiente antes do projeto." },
  { titulo: "Showroom em Foz do Iguaçu", texto: "Tecidos, persianas, móveis e decoração para ver de perto." },
];
