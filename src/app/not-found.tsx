import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function NaoEncontrado() {
  return (
    <>
      <Header />
      <main className="bg-preto pb-32 pt-44 text-branco">
        <div className="container-site max-w-2xl text-center">
          <p className="sobretitulo text-branco/50">Erro 404</p>
          <h1 className="mt-5 text-5xl md:text-6xl">Página não encontrada.</h1>
          <p className="mt-6 text-branco/65">O endereço pode ter mudado ou o item não está mais disponível.</p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="btn-branco">
              Ir para a Home
            </Link>
            <Link href="/produtos" className="btn-contorno-claro">
              Ver produtos
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
