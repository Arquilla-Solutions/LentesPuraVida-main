// The same 38 URLs as today's sitemap (/workspace/out/lentes-prelaunch/live-sitemap-paths.txt).
// Not listed: /carrito, /checkout, /pedido-recibido (noindex), /lentes/ninos (redirect), /admin, /api.
import type { MetadataRoute } from "next";
import { CATEGORIES, FRAMES } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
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
  return paths.map((p) => ({ url: `${SITE_URL}${p === "/" ? "/" : p}`, lastModified, changeFrequency: p === "/" ? "weekly" : "monthly", priority: p === "/" ? 1 : p.startsWith("/lentes") ? 0.8 : 0.5 }));
}
