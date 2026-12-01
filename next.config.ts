import type { NextConfig } from "next";
import blogAntigo from "./redirects-blog.json";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY ?? "";

const supabaseHost = (() => {
  try {
    return new URL(SUPABASE_URL).hostname;
  } catch {
    return "";
  }
})();

const config: NextConfig = {
  // Postgres em memória do modo demonstração (só em desenvolvimento, sem Supabase)
  serverExternalPackages: ["@electric-sql/pglite"],
  // Repassa as chaves públicas do Supabase ao navegador (o .env usa SUPABASE_URL / SUPABASE_ANON_KEY).
  env: {
    NEXT_PUBLIC_SUPABASE_URL: SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: SUPABASE_ANON_KEY,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      ...(supabaseHost ? [{ protocol: "https" as const, hostname: supabaseHost }] : []),
    ],
  },
  async redirects() {
    return [
      { source: "/sobre-nos", destination: "/sobre", permanent: true },
      { source: "/processo", destination: "/como-trabalhamos", permanent: true },
      { source: "/produtos/cortinas", destination: "/cortinas", permanent: true },
      // Matérias do blog antigo (preencha redirects-blog.json)
      ...(blogAntigo.redirects as { de: string; para: string }[]).map((r) => ({ source: r.de, destination: r.para || "/blog", permanent: true })),
      // Endereços antigos das peças
      { source: "/moveis/:slug", destination: "/produto/:slug", permanent: true },
      { source: "/decoracao/:slug", destination: "/produto/:slug", permanent: true },
      { source: "/contato", destination: "/sobre#showroom", permanent: true },
      { source: "/portfolio/:path*", destination: "/como-trabalhamos", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/bio", destination: "/bio/index.html" },
        { source: "/black-friday-2026", destination: "/black-friday-2026/index.html" },
      ],
    };
  },
};

export default config;
