import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";

/**
 * Vercel Analytics (sempre) e Google Analytics 4 (se NEXT_PUBLIC_GA_ID estiver configurado).
 * Eventos personalizados: lead_submit e whatsapp_click (src/lib/analytics.ts).
 */
export function Medicao() {
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <>
      <Analytics />
      {ga && /^G-[A-Z0-9]+$/.test(ga) && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
    </>
  );
}
