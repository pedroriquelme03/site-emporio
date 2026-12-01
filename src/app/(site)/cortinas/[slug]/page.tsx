import { DetalheProduto, metaProduto } from "@/components/paginas/DetalheProduto";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  return metaProduto("cortina", (await params).slug);
}

export default async function Pagina({ params }: Props) {
  return <DetalheProduto tipo="cortina" slug={(await params).slug} />;
}
