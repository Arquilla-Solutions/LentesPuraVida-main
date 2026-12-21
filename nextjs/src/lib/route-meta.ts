// Metadata for the generated /lentes/<frame> and /lentes/<category> routes (scripts/build-routes.mjs).
// Static `metadata` objects (not generateMetadata) on purpose: vinext prerenders with no User-Agent and then
// streams generateMetadata into <body>; a static object always lands in <head> (BUILD_NOTES, vinext findings).
import type { Metadata } from "next";
import { categoryById, frameBySlug, mainShot, materialWords, shapePlural, type Frame } from "./catalog";
import { SHAPES, guideByPath } from "@/data/guides";
import { OG_BASE, alternatesFor, pageMetadata } from "./seo";

export function categoryMetadata(id: string): Metadata {
  const cat = categoryById(id)!;
  return {
    title: { absolute: cat.title },
    description: cat.description,
    alternates: alternatesFor(cat.path),
    openGraph: { ...OG_BASE, url: cat.path, title: cat.h1, description: cat.description },
  };
}

const shareShot = (f: Frame) => mainShot(f.colors[0]);

export function frameMetadata(slug: string): Metadata {
  const f = frameBySlug(slug)!;
  const mat = materialWords(f.material);
  const shape = shapePlural(f.shape);
  return {
    title: { absolute: `Lentes ${f.name}: ${shape} de ${mat} | Lentes Pura Vida` },
    description: `Lentes ${f.name}, ${shape} de ${mat}, en ${f.colors.length} ${f.colors.length === 1 ? "color" : "colores"}. Hasta 60% menos que en la óptica, envío a toda Costa Rica. Le cotizamos según su receta.`,
    alternates: alternatesFor(`/lentes/${f.slug}`),
    // Share text without fixed prices.
    openGraph: {
      ...OG_BASE,
      url: `/lentes/${f.slug}`,
      title: `Lentes ${f.name}`,
      description: `Lentes ${f.name} ${shape} de ${mat}, hasta 60% menos que en la óptica. Envío a toda Costa Rica.`,
      // WebP, not AVIF: WhatsApp, Facebook and X often fail to preview AVIF.
      images: [{ url: shareShot(f).webp ?? shareShot(f).avif, width: shareShot(f).w, height: shareShot(f).h, alt: `Lentes ${f.name} ${shape} de ${mat}` }],
    },
  };
}

// ---------- SEO content pages (src/data/guides.ts) ----------
export const guideMetadata = (path: string): Metadata => {
  const g = guideByPath(path);
  return pageMetadata({ path: g.path, title: g.title, description: g.description, ogTitle: g.h1, article: !g.path.startsWith("/lentes/") });
};
export const shapeMetadata = (id: string): Metadata => {
  const s = SHAPES.find((x) => x.id === id)!;
  return pageMetadata({ path: s.path, title: s.title, description: s.description, ogTitle: s.h1 });
};
