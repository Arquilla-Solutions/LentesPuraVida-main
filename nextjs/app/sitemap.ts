// Every indexable URL: the 38 from today's live sitemap plus the SEO pass pages (src/data/guides.ts SEO_PAGES).
// lastmod: the content date for the SEO pages, CATALOG_UPDATED for the rest (catalog and store pages). Fixed dates on
// purpose: Google ignores lastmod when it changes on every fetch. Bump CATALOG_UPDATED when those pages really change.
// Not listed: /carrito, /checkout, /pedido-recibido (noindex), /admin, /api.
import type { MetadataRoute } from "next";
import { SEO_PAGES } from "@/data/guides";
import { CATEGORIES, FRAMES } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

const CATALOG_UPDATED = new Date("2026-12-20T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/lentes",
    ...CATEGORIES.map((c) => c.path),
    ...FRAMES.map((f) => `/lentes/${f.slug}`),
    "/como-funciona",
    "/preguntas-frecuentes",
    "/lentes-y-tratamientos",
    "/sobre-nosotros",
    "/envios-y-garantia",
    "/privacidad",
  ];
  const entry = (p: string, lastModified: Date) => ({
    url: `${SITE_URL}${p === "/" ? "/" : p}`,
    lastModified,
    changeFrequency: (p === "/" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: p === "/" ? 1 : p.startsWith("/lentes") ? 0.8 : 0.6,
  });
  return [...paths.map((p) => entry(p, CATALOG_UPDATED)), ...SEO_PAGES.map((s) => entry(s.path, new Date(s.updated)))];
}
