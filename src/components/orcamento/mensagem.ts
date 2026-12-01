import { PRODUTOS_FORM, type ProdutoForm } from "@/lib/site";

export type DadosOrcamento = {
  produto: ProdutoForm | "";
  modelo: string;
  medidas: string;
  cidade: string;
  nome: string;
};

/** Texto que chega no WhatsApp da loja. Nunca fala de preço. */
export function montarMensagem(d: DadosOrcamento) {
  const produto = PRODUTOS_FORM.find((p) => p.valor === d.produto)?.nome;
  const linhas = [`Olá! Meu nome é ${d.nome.trim()} e gostaria de um orçamento.`, ""];
  if (produto) linhas.push(`*Produto:* ${produto}`);
  if (d.modelo.trim()) linhas.push(`*Modelo / necessidade:* ${d.modelo.trim()}`);
  if (d.medidas.trim()) linhas.push(`*Medidas aproximadas:* ${d.medidas.trim()}`);
  if (d.cidade.trim()) linhas.push(`*Cidade:* ${d.cidade.trim()}`);
  linhas.push("", "_Enviado pelo site_");
  return linhas.join("\n");
}

export function linkWhatsApp(numero: string, mensagem: string) {
  return `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(mensagem)}`;
}
