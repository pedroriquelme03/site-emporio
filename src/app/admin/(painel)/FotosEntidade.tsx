"use client";

import { useRouter } from "next/navigation";
import { GerenciadorFotos } from "@/components/admin/widgets";
import type { Foto } from "@/lib/types";
import { adicionarFotos, atualizarFoto, excluirFoto, reordenarFotos } from "./acoes";

/** Fotos de um modelo, peça ou serviço, ligadas às ações do servidor. */
export function FotosEntidade({
  entidade,
  entidadeId,
  fotos,
  nomePadrao,
  comTecido = false,
  comTipo = true,
}: {
  entidade: Foto["entidade_tipo"];
  entidadeId: string;
  fotos: Foto[];
  nomePadrao: string;
  comTecido?: boolean;
  comTipo?: boolean;
}) {
  const router = useRouter();
  const depois = async <T,>(p: Promise<T>) => {
    await p;
    router.refresh();
  };
  return (
    <GerenciadorFotos
      fotos={fotos}
      pasta={`${entidade}s/${entidadeId}`}
      nomePadrao={nomePadrao}
      comTecido={comTecido}
      comTipo={comTipo}
      onAdicionar={(enviadas, tipo) =>
        depois(
          adicionarFotos(
            entidade,
            entidadeId,
            enviadas.map((f) => ({ url: f.url, largura: f.largura, altura: f.altura, alt: nomePadrao })),
            tipo,
          ),
        )
      }
      onAtualizar={(id, campos) => depois(atualizarFoto(id, campos))}
      onReordenar={(ids) => depois(reordenarFotos(ids))}
      onExcluir={(id) => depois(excluirFoto(id))}
    />
  );
}
