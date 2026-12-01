import { metaPeca, PaginaPeca } from "@/components/paginas/Pecas";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  return metaPeca((await params).slug);
}

export default async function Pagina({ params }: Props) {
  return <PaginaPeca slug={(await params).slug} />;
}
