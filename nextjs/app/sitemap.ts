// Every indexable URL: the 38 from today's live sitemap plus the SEO pass pages (src/data/guides.ts SEO_PAGES).
// lastmod: the content date for the SEO pages, the build date for the rest (catalog and store pages).
// Not listed: /carrito, /checkout, /pedido-recibido (noindex), /admin, /api.
import type { MetadataRoute } from "next";
import { SEO_PAGES } from "@/data/guides";
import { CATEGORIES, FRAMES } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const built = new Date();
  const paths = [
    "/",
    "/lentes",
    ...CATEGORIES.map((c) => c.path),
    ...FRAMES.map((f) => `/lentes/${f.slug}`),
    "/como-funciona",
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
  return [...paths.map((p) => entry(p, built)), ...SEO_PAGES.map((s) => entry(s.path, new Date(s.updated)))];
}
