import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { ESPACOS_FOTO } from "@/lib/fotos";
import { removerFotoSite, salvarFotoSite } from "../acoes";
import { EspacoFoto } from "./EspacoFoto";

export const metadata = { title: "Fotos do site" };

export default async function FotosSite() {
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("fotos_site").select("chave, url, alt");
  const mapa = Object.fromEntries((data ?? []).map((f) => [f.chave, f]));
  return (
    <>
      <CabecalhoAdmin
        titulo="Fotos do site"
        texto="Fotos institucionais: banner, loja, ateliê, equipe. Prefira fotos reais, bem iluminadas e na horizontal. Enquanto um espaço estiver vazio, o site mostra um fundo neutro com o monograma."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ESPACOS_FOTO.map((e) => (
          <EspacoFoto
            key={e.chave}
            espaco={e}
            atual={mapa[e.chave] ?? null}
            salvar={salvarFotoSite.bind(null, e.chave)}
            remover={removerFotoSite.bind(null, e.chave)}
          />
        ))}
      </div>
    </>
  );
}
