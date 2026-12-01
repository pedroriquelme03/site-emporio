import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/site";

// Provisório: sitemap completo na Fase 11
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: absUrl("/") }];
}
