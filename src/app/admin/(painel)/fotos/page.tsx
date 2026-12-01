import { CabecalhoAdmin } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin";
import { ESPACOS_FOTO } from "@/lib/fotos";
import { EspacoFoto } from "./EspacoFoto";

export const metadata = { title: "Fotos do site" };

export default async function FotosSite() {
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("fotos").select("entidade_id, url, alt").eq("entidade_tipo", "site");
  const atuais = Object.fromEntries((data ?? []).map((f) => [f.entidade_id, { url: f.url, alt: f.alt }]));
  const faltam = ESPACOS_FOTO.filter((e) => !atuais[e.chave]).length;
  return (
    <>
      <CabecalhoAdmin
        titulo="Fotos do site"
        texto={`Fotos fixas das páginas (ateliê, instaladores, loja, topos). ${faltam ? `Faltam ${faltam} de ${ESPACOS_FOTO.length}.` : "Todas preenchidas."}`}
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ESPACOS_FOTO.map((e) => (
          <EspacoFoto key={e.chave} chave={e.chave} nome={e.nome} onde={e.onde} atual={atuais[e.chave]} />
        ))}
      </ul>
    </>
  );
}
