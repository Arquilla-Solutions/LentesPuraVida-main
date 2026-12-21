// Shared Open Graph defaults. A page that sets its own `openGraph` replaces the layout's, so pages spread this.
export const OG_BASE = {
  type: "website" as const,
  siteName: "Lentes Pura Vida",
  locale: "es_CR",
  images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lentes Pura Vida: lentes recetados con envío a toda Costa Rica" }],
};

import { SITE_URL } from "./site";

/** The home URL with its slash, the same as sitemap.xml and the Organization url (app/page.tsx writes its own links). */
export const HOME_URL = `${SITE_URL}/`;

/** Canonical + hreflang for an indexable page: one Spanish (Costa Rica) version, which is also the default. */
export const alternatesFor = (path: string) => ({ canonical: path, languages: { "es-CR": path, "x-default": path } });

/** Offer.validFrom in Product JSON-LD: a fixed date, so the markup does not change on every build. */
export const OFFER_VALID_FROM = "2026-01-01";

/** Offer price valid until the end of next year, computed at build time (Product JSON-LD). */
export const priceValidUntil = () => `${new Date().getFullYear() + 1}-12-31`;

/** Metadata for a content page (guides, lens pages, shape pages). Share text never carries a dollar price. */
export function pageMetadata(p: { path: string; title: string; description: string; ogTitle?: string; article?: boolean }) {
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: alternatesFor(p.path),
    openGraph: { ...OG_BASE, ...(p.article ? { type: "article" as const } : {}), url: p.path, title: p.ogTitle ?? p.title.replace(/ \| Lentes Pura Vida$/, ""), description: p.description },
  };
}
