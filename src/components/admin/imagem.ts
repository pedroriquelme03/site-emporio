"use client";

import { supabaseNavegador } from "@/lib/supabase/browser";
import { slugify } from "@/lib/utils";

/** Maior lado da foto guardada. O site gera as outras larguras sozinho (next/image: 640, 828, 1200, 1920...). */
const LADO_MAX = 2400;
const QUALIDADE = 0.82;

export type Enviada = { url: string; largura: number; altura: number; nome: string };

/** Redimensiona e converte para WebP no navegador, antes de enviar. Fotos de celular de 8 MB viram ~400 KB. */
export async function comprimir(arquivo: File): Promise<{ blob: Blob; largura: number; altura: number }> {
  const bmp = await createImageBitmap(arquivo, { imageOrientation: "from-image" }).catch(() => null);
  if (!bmp) throw new Error(`Não consegui ler "${arquivo.name}". Use JPG, PNG ou WebP.`);
  const escala = Math.min(1, LADO_MAX / Math.max(bmp.width, bmp.height));
  const largura = Math.round(bmp.width * escala);
  const altura = Math.round(bmp.height * escala);
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("O navegador não conseguiu processar a imagem.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, largura, altura);
  bmp.close();
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/webp", QUALIDADE));
  if (!blob) throw new Error("O navegador não conseguiu gerar a imagem WebP.");
  return { blob, largura, altura };
}

/** Comprime e envia para o bucket "midia". Chama onProgresso(i, total) a cada foto. */
export async function enviarFotos(arquivos: File[], pasta: string, onProgresso?: (feitas: number, total: number) => void) {
  const sb = supabaseNavegador();
  const enviadas: Enviada[] = [];
  for (const [i, arq] of arquivos.entries()) {
    if (!arq.type.startsWith("image/")) throw new Error(`"${arq.name}" não é uma imagem.`);
    if (arq.size > 30 * 1024 * 1024) throw new Error(`"${arq.name}" passa de 30 MB.`);
    const { blob, largura, altura } = await comprimir(arq);
    const nome = slugify(arq.name.replace(/\.[^.]+$/, "")) || "foto";
    const caminho = `${pasta}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${nome}.webp`;
    const { error } = await sb.storage.from("midia").upload(caminho, blob, { cacheControl: "31536000", contentType: "image/webp" });
    if (error) throw new Error(`Falha ao enviar "${arq.name}": ${error.message}`);
    enviadas.push({ url: sb.storage.from("midia").getPublicUrl(caminho).data.publicUrl, largura, altura, nome: arq.name });
    onProgresso?.(i + 1, arquivos.length);
  }
  return enviadas;
}
