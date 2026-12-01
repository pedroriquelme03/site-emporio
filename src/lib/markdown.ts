import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

export function markdownParaHtml(md: string | null | undefined) {
  const html = marked.parse(md ?? "", { async: false, gfm: true }) as string;
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2", "figure", "figcaption"]),
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
    },
    transformTags: {
      a: (_tag, attribs) => {
        const externo = /^https?:\/\//.test(attribs.href ?? "");
        return { tagName: "a", attribs: externo ? { ...attribs, target: "_blank", rel: "noopener" } : attribs };
      },
      img: (_tag, attribs) => ({ tagName: "img", attribs: { ...attribs, loading: "lazy" } }),
    },
  });
}

/** Perguntas (### Pergunta?) da seção "## Perguntas frequentes", para o JSON-LD FAQPage. */
export function extrairFaq(md: string | null | undefined) {
  const texto = md ?? "";
  const inicio = texto.search(/^##\s+(perguntas frequentes|faq|dúvidas frequentes)/im);
  if (inicio < 0) return [];
  const secao = texto.slice(inicio).split(/\n##\s/)[0];
  const itens: { pergunta: string; resposta: string }[] = [];
  for (const parte of secao.split(/^###\s+/m).slice(1)) {
    const [linha, ...corpo] = parte.split("\n");
    const resposta = corpo.join(" ").replace(/[*_`>#]/g, "").replace(/\s+/g, " ").trim();
    if (linha.trim() && resposta) itens.push({ pergunta: linha.trim(), resposta });
  }
  return itens.slice(0, 10);
}
