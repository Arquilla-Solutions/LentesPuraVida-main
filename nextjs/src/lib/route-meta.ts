// Metadata for the generated /lentes/<frame> and /lentes/<category> routes (scripts/build-routes.mjs).
// Static `metadata` objects (not generateMetadata) on purpose: vinext prerenders with no User-Agent and then
// streams generateMetadata into <body>; a static object always lands in <head> (BUILD_NOTES, vinext findings).
import type { Metadata } from "next";
import { categoryById, frameBySlug, mainShot } from "./catalog";
import { OG_BASE } from "./seo";

const MATERIAL: Record<string, string> = { "Plástico": "plástico", "Metal": "metal", "Mixto (plástico y metal)": "plástico y metal" };

export function categoryMetadata(id: string): Metadata {
  const cat = categoryById(id)!;
  return {
    title: { absolute: `${cat.h1} en Costa Rica | Lentes Pura Vida` },
    description: cat.description,
    alternates: { canonical: cat.path },
    openGraph: { ...OG_BASE, url: cat.path, title: cat.h1, description: cat.description },
  };
}

export function frameMetadata(slug: string): Metadata {
  const f = frameBySlug(slug)!;
  const mat = MATERIAL[f.material] ?? f.material.toLowerCase();
  return {
    title: { absolute: `Lentes ${f.name} de ${mat}, hasta 60% menos | Lentes Pura Vida` },
    description: `Lentes ${f.name}, ${f.shape.toLowerCase()} de ${mat}, en ${f.colors.length} ${f.colors.length === 1 ? "color" : "colores"}. Hasta 60% menos que en la óptica, envío a toda Costa Rica. Le cotizamos según su receta.`,
    alternates: { canonical: `/lentes/${f.slug}` },
    // Share text without fixed prices.
    openGraph: {
      ...OG_BASE,
      url: `/lentes/${f.slug}`,
      title: `Lentes ${f.name}`,
      description: `Lentes ${f.name} de ${mat}, hasta 60% menos que en la óptica. Envío a toda Costa Rica.`,
      images: [{ url: mainShot(f.colors[0]).avif, width: 640, height: 320, alt: `Lentes ${f.name}` }],
    },
  };
}
