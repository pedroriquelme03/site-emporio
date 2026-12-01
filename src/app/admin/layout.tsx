import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · Painel Empório" },
  robots: { index: false, follow: false },
};

export default function AdminRaiz({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-gelo text-preto">{children}</div>;
}
