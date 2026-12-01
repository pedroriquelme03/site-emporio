import { DetalheProduto, metaProduto } from "@/components/paginas/DetalheProduto";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  return metaProduto("movel", (await params).slug);
}

export default async function Pagina({ params }: Props) {
  return <DetalheProduto tipo="movel" slug={(await params).slug} />;
}
