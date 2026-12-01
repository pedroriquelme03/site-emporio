import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return "";
  }
})();

const config: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      ...(supabaseHost ? [{ protocol: "https" as const, hostname: supabaseHost }] : []),
    ],
  },
  async redirects() {
    return [
      { source: "/sobre", destination: "/sobre-nos", permanent: true },
      { source: "/processo", destination: "/portfolio", permanent: true },
      { source: "/produtos/cortinas", destination: "/cortinas", permanent: true },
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
