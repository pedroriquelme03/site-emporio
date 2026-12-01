"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { supabaseNavegador } from "@/lib/supabase/browser";

const ERROS: Record<string, string> = {
  config: "O Supabase ainda não foi configurado. Preencha as variáveis de ambiente.",
  "sem-acesso": "Seu usuário entrou, mas não tem acesso ao painel. Peça para um administrador liberar.",
};

function FormLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(ERROS[params.get("erro") ?? ""] ?? "");

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    if (!supabaseConfigurado) return setErro(ERROS.config);
    setCarregando(true);
    setErro("");
    const sb = supabaseNavegador();
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password: senha });
    setCarregando(false);
    if (error) return setErro("E-mail ou senha incorretos.");
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={entrar} className="space-y-5">
      <div>
        <label htmlFor="email" className="rotulo">
          E-mail
        </label>
        <input id="email" type="email" className="campo" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
      </div>
      <div>
        <label htmlFor="senha" className="rotulo">
          Senha
        </label>
        <input id="senha" type="password" className="campo" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required />
      </div>
      {erro && <p className="text-sm text-red-700">{erro}</p>}
      <button type="submit" className="btn-preto w-full" disabled={carregando}>
        {carregando && <Loader2 className="size-4 animate-spin" />} Entrar
      </button>
    </form>
  );
}

export default function Login() {
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm bg-branco p-8 shadow-sm md:p-10">
        <Image src="/brand/logo-completo-preto.png" alt="Empório das Cortinas" width={904} height={605} className="mx-auto h-auto w-36" priority />
        <p className="sobretitulo mb-8 mt-8 text-center">Painel administrativo</p>
        <Suspense>
          <FormLogin />
        </Suspense>
      </div>
    </main>
  );
}
