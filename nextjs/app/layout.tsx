import type { Metadata, Viewport } from "next";
import "./globals.css";
import "@/styles/seo.css";
import "@/styles/redesign.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { LensPanelHost } from "@/components/lens/LensPanelHost";
import { SiteRuntime } from "@/components/SiteRuntime";
import { OG_BASE } from "@/lib/seo";
import { BRAND_LOGO, CR_PROVINCES, SITE_LANG, SITE_NAME, SITE_URL, STORE_RATING, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Lentes recetados en Costa Rica | Lentes Pura Vida", template: "%s | Lentes Pura Vida" },
  description: "Lentes recetados con envío a toda Costa Rica, hasta 60% menos que en la óptica. Escoja el modelo y una persona le cotiza el total por WhatsApp.",
  applicationName: SITE_NAME,
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  // No fixed dollar prices in share text.
  openGraph: OG_BASE,
  twitter: { card: "summary_large_image" },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon-32.png", sizes: "32x32" }], apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff", colorScheme: "light" };

const ORG = {
  "@context": "https://schema.org",
  "@type": ["Organization", "OnlineStore", "Optician"],
  "@id": `${SITE_URL}/#business`,
  name: SITE_NAME,
  alternateName: ["Pura Vida Lentes", "Lentes Pura Vida Costa Rica"],
  description: "Lentes recetados con envío a toda Costa Rica, hechos en Estados Unidos por un laboratorio óptico certificado.",
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og-image.png`,
  logo: BRAND_LOGO,
  telephone: WHATSAPP_DISPLAY,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: WHATSAPP_DISPLAY,
    url: `https://wa.me/${WHATSAPP_NUMBER}`,
    areaServed: "CR",
    availableLanguage: ["es"],
  },
  priceRange: "$$",
  currenciesAccepted: "USD, CRC",
  paymentAccepted: "SINPE Móvil, Transferencia bancaria",
  knowsLanguage: ["es-CR", "es"],
  // sameAs left out on purpose: no verified social profiles yet (decision in SEO_PLAN.md).
  address: { "@type": "PostalAddress", addressCountry: "CR" },
  areaServed: [
    { "@type": "Country", name: "Costa Rica" },
    ...CR_PROVINCES.map((name) => ({ "@type": "AdministrativeArea", name, containedInPlace: { "@type": "Country", name: "Costa Rica" } })),
  ],
  // Store rating as backed by the repo (4,9 from 127). The "Más de 1.000 opiniones" line is never put here.
  aggregateRating: { "@type": "AggregateRating", ratingValue: String(STORE_RATING.score), reviewCount: String(STORE_RATING.count), bestRating: "5", worstRating: "1" },
};
const WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: SITE_LANG,
  publisher: { "@id": `${SITE_URL}/#business` },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={SITE_LANG}>
      <head>
        <link rel="preload" href="/fonts/figtree-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/newsreader-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <Header />
        <main id="contenido">{children}</main>
        <Footer />
        <CartDrawer />
        <LensPanelHost />
        <SiteRuntime />
        <JsonLd data={[ORG, WEBSITE]} />
      </body>
    </html>
  );
}
