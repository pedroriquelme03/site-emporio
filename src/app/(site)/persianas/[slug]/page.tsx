import { metaModelo, PaginaModelo } from "@/components/paginas/Modelos";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  return metaModelo("persianas", (await params).slug);
}

export default async function Pagina({ params }: Props) {
  return <PaginaModelo categoria="persianas" slug={(await params).slug} />;
}
