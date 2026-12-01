/** Textos institucionais reaproveitados em várias páginas. */

export const ETAPAS = [
  {
    titulo: "Primeiro contato",
    texto: "Você fala com a gente pelo WhatsApp, pelo formulário ou visitando o showroom. Entendemos o ambiente e o que você procura.",
  },
  {
    titulo: "Visita técnica",
    texto: "Vamos até o local para medir com precisão, avaliar parede, forro e incidência de luz e indicar a melhor solução.",
  },
  {
    titulo: "Projeto e orçamento",
    texto: "Apresentamos modelos, tecidos, cores e acionamentos, com um orçamento claro e sem surpresas.",
  },
  {
    titulo: "Produção no ateliê",
    texto: "Cortinas confeccionadas no nosso ateliê próprio, com acabamento conferido peça por peça.",
  },
  {
    titulo: "Instalação",
    texto: "Instalação feita pela nossa equipe própria, uniformizada e treinada, com cuidado e limpeza no seu ambiente.",
  },
  {
    titulo: "Pós-venda",
    texto: "Acompanhamos depois da entrega e cuidamos de ajustes, manutenção, lavagem e garantia.",
  },
];

export const DIFERENCIAIS = [
  { titulo: "Ateliê próprio", texto: "Confecção sob medida feita por nós, com controle de qualidade em cada costura." },
  { titulo: "Equipe própria de instalação", texto: "Instaladores uniformizados e treinados, sem terceirização." },
  { titulo: "Visita técnica", texto: "Medição precisa e orientação no próprio ambiente antes do projeto." },
  { titulo: "Showroom em Foz do Iguaçu", texto: "Veja tecidos, persianas, móveis e decoração de perto, com atendimento personalizado." },
  { titulo: "Personalização", texto: "Medidas especiais, tecidos, cores, acabamentos e acionamentos escolhidos para o seu projeto." },
  { titulo: "Pós-venda de verdade", texto: "Garantia, manutenção, lavagem e higienização com quem fez o seu produto." },
];

export const TIPOS_TECIDO: Record<string, { nome: string; texto: string }> = {
  decorativo: {
    nome: "Decorativo",
    texto:
      "Prioriza a estética: textura, trama e caimento. Deixa passar parte da luz e traz privacidade sem escurecer o ambiente por completo.",
  },
  tela_solar: {
    nome: "Tela solar",
    texto:
      "Tecido técnico que filtra a luz e reduz o calor e os raios UV, mantendo a visão para o lado de fora. Ideal para salas, escritórios e varandas.",
  },
  blackout: {
    nome: "Blackout",
    texto:
      "Bloqueia a entrada de luz. Indicado para quartos, home theaters e ambientes que precisam de escurecimento total e mais conforto térmico.",
  },
};

export const ACIONAMENTOS: Record<string, { nome: string; texto: string }> = {
  manual: {
    nome: "Manual",
    texto: "Simples, prático e durável: corrente, cordão, bastão ou deslizamento direto no trilho.",
  },
  motorizado: {
    nome: "Motorizado",
    texto:
      "Motor silencioso com controle remoto, interruptor, aplicativo ou assistente de voz. Permite programar horários e integrar com a automação da casa.",
  },
};
