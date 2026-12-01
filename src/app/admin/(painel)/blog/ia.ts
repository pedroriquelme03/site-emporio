"use server";

import { GoogleGenAI, Type } from "@google/genai";
import { exigirEquipe } from "@/lib/admin";
import { SITE } from "@/lib/site";
import { slugify } from "@/lib/utils";

export type PedidoMateria = {
  titulo: string;
  assunto: string;
  referencia: string;
  palavraChave?: string;
};

export type MateriaGerada = {
  titulo: string;
  slug: string;
  palavra_chave: string;
  seo_titulo: string;
  seo_descricao: string;
  resumo: string;
  capa_alt: string;
  conteudo: string;
};

const INSTRUCOES = `Você é redator de SEO da ${SITE.nomeCompleto}, loja de ${SITE.endereco.cidade} (${SITE.endereco.uf}) que vende cortinas e persianas sob medida (ateliê próprio), móveis e decoração, e presta serviços de visita técnica, instalação com equipe própria, lavagem, higienização, manutenção e motorização.

Escreva em português do Brasil, tom elegante, claro e útil, para quem está decidindo uma compra ou cuidando da casa.

Regras obrigatórias:
- Texto original. Use a referência só como fonte de fatos; nunca copie frases dela.
- Não invente dados da loja: preços, prazos, anos de mercado, número de clientes, prazos de garantia, prêmios ou marcas de fornecedores.
- Não cite nomes de marcas ou fornecedores.
- Use a palavra-chave principal no título, no primeiro parágrafo, em pelo menos um subtítulo e de forma natural no texto (sem repetição forçada).
- Cite ${SITE.endereco.cidade} de forma natural 1 a 3 vezes quando fizer sentido.
- Conteúdo em Markdown, SEM título H1 (o título vai separado). Estrutura: introdução de 2 parágrafos; 4 a 6 seções com "## "; use "### ", listas e **negrito** quando ajudar a leitura; uma seção "## Perguntas frequentes" com 3 a 5 perguntas em "### Pergunta?" seguidas da resposta em 1 parágrafo; termine com uma seção curta "## Como a Empório pode ajudar" com chamada para orçamento.
- Inclua 2 a 4 links internos em Markdown, escolhendo entre: [cortinas sob medida](/cortinas), [persianas](/persianas), [móveis](/moveis), [decoração](/decoracao), [serviços de lavagem e manutenção](/servicos), [visita técnica e orçamento](/orcamento), [como trabalhamos](/como-trabalhamos).
- Tamanho: 900 a 1400 palavras.
- seo_titulo: até 60 caracteres. seo_descricao: entre 140 e 158 caracteres, com chamada para ação. titulo: até 70 caracteres.`;

function hostPrivado(host: string) {
  return (
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host === "[::1]"
  );
}

/** Se a referência for um link, baixa o texto da página para servir de fonte. */
async function textoDaReferencia(ref: string) {
  const r = ref.trim();
  if (!/^https?:\/\/\S+$/i.test(r)) return r.slice(0, 15000);
  try {
    const url = new URL(r);
    if (hostPrivado(url.hostname)) return r;
    const resp = await fetch(url, {
      signal: AbortSignal.timeout(10000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; EmporioBlogBot/1.0)" },
      redirect: "follow",
    });
    if (!resp.ok) return r;
    const html = (await resp.text()).slice(0, 1_500_000);
    const texto = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<(nav|footer|header|aside)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();
    return `Fonte: ${r}\n\n${texto.slice(0, 15000)}`;
  } catch {
    return r;
  }
}

export async function gerarMateria(pedido: PedidoMateria): Promise<{ ok: true; materia: MateriaGerada } | { ok: false; erro: string }> {
  await exigirEquipe();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { ok: false, erro: "Falta configurar a variável GEMINI_API_KEY no servidor." };
  if (!pedido.titulo.trim() && !pedido.assunto.trim()) return { ok: false, erro: "Preencha pelo menos o título ou o assunto." };

  const referencia = pedido.referencia.trim() ? await textoDaReferencia(pedido.referencia) : "";

  const prompt = [
    `Título desejado da matéria: ${pedido.titulo.trim() || "(sugira um)"}`,
    `Assunto / pauta: ${pedido.assunto.trim() || "(use o título)"}`,
    pedido.palavraChave?.trim()
      ? `Palavra-chave principal: ${pedido.palavraChave.trim()}`
      : "Palavra-chave principal: escolha a melhor para o tema, pensando em buscas locais.",
    referencia ? `\nReferência (use apenas como fonte de informação, sem copiar):\n"""\n${referencia}\n"""` : "",
  ].join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const resp = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: INSTRUCOES,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titulo: { type: Type.STRING },
            palavra_chave: { type: Type.STRING },
            seo_titulo: { type: Type.STRING },
            seo_descricao: { type: Type.STRING },
            resumo: { type: Type.STRING, description: "1 ou 2 frases que resumem a matéria" },
            capa_alt: { type: Type.STRING, description: "Texto alternativo sugerido para a foto de capa" },
            conteudo: { type: Type.STRING, description: "Corpo da matéria em Markdown, sem H1" },
          },
          required: ["titulo", "palavra_chave", "seo_titulo", "seo_descricao", "resumo", "capa_alt", "conteudo"],
        },
      },
    });
    const dados = JSON.parse(resp.text ?? "{}") as Omit<MateriaGerada, "slug">;
    if (!dados.conteudo) return { ok: false, erro: "A IA não devolveu o texto. Tente de novo." };
    return {
      ok: true,
      materia: {
        ...dados,
        conteudo: dados.conteudo.replace(/^#\s+.+\n+/, "").trim(),
        slug: slugify(dados.titulo || pedido.titulo),
      },
    };
  } catch (e) {
    console.error("gerarMateria:", e);
    return { ok: false, erro: "Não foi possível gerar agora. Confira a chave da IA e tente novamente." };
  }
}
