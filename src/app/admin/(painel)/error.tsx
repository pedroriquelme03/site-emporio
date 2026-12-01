"use client";

export default function ErroPainel({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="bg-branco p-8">
      <h1 className="text-3xl">Não foi possível concluir.</h1>
      <p className="mt-4 text-cinza">
        {error.message && !error.message.includes("Server Components")
          ? error.message
          : "Verifique os campos e tente de novo. Se o erro for ao salvar, confira se o endereço (slug) já não existe em outro item."}
      </p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={reset} className="btn-preto">
          Tentar de novo
        </button>
        <button type="button" onClick={() => history.back()} className="btn-contorno">
          Voltar
        </button>
      </div>
      {error.digest && <p className="mt-6 text-xs text-nevoa">Código: {error.digest}</p>}
    </div>
  );
}
