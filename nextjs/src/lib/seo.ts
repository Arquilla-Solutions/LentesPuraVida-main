// Shared Open Graph defaults. A page that sets its own `openGraph` replaces the layout's, so pages spread this.
export const OG_BASE = {
  type: "website" as const,
  siteName: "Lentes Pura Vida",
  locale: "es_CR",
  images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lentes Pura Vida: lentes recetados con envío a toda Costa Rica" }],
};
