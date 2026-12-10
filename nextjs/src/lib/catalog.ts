// Catalog read from src/data/catalog.generated.json (scripts/build-catalog.mjs). Server components only:
// the JSON stays on the server, pages get HTML.
import data from "@/data/catalog.generated.json";

export type View = "front" | "side" | "top";
export interface Shot { avif: string; avifSm?: string; webp?: string; w: number; h: number }
export interface FrameColor { name: string; slug: string; en: string; swatch: { bg: string; ring?: string }; photos: Partial<Record<View, Shot>> }
export interface FrameSize { label: string; lens: number; bridge: number; temple: number }
export type CategoryId = "mujer" | "hombre" | "unisex" | "ninos";
export interface Frame {
  slug: string; name: string; alt: string; desc: string; price: number; comparePrice: number;
  material: string; shape: string; rim: string; weight: number | null; sizes: FrameSize[]; primarySize: string;
  features: string[]; gender: string; kids: boolean; categories: CategoryId[]; featured: boolean; colors: FrameColor[];
}

export const FRAMES = data.frames as Frame[];
export const CATALOG_COUNTS = data.counts;
export const modelCount = FRAMES.length;

export const frameBySlug = (slug: string) => FRAMES.find((f) => f.slug === slug);

/** A color of a frame by slug, else its first color. */
export const colorOf = (f: Frame, colorSlug?: string) => f.colors.find((c) => c.slug === colorSlug) ?? f.colors[0];

/** Front view, else side, else top. */
export const mainShot = (c: FrameColor) => c.photos.front ?? c.photos.side ?? c.photos.top!;
/** Second view for hover/swipe: side, else top. */
export const altShot = (c: FrameColor) => [c.photos.side, c.photos.top].find((s) => s && s !== mainShot(c));

export interface Category { id: Exclude<CategoryId, "ninos">; label: string; path: string; title: string; h1: string; intro: string; description: string }

// Copy from ../src/lib/catalog.ts. Niños is not here: no frame with photos (it redirects to /lentes).
export const CATEGORIES: Category[] = [
  {
    id: "mujer", label: "Mujer", path: "/lentes/mujer",
    title: "Lentes recetados para mujer en Costa Rica | Lentes Pura Vida",
    h1: "Lentes recetados para mujer",
    intro: "Lentes de plástico y metal en formas clásicas y modernas. Escoja los que le gusten y le cotizamos los lentes graduados según su receta.",
    description: "Lentes recetados para mujer, hasta 60% menos que en la óptica, con envío a toda Costa Rica. Escoja el modelo y le cotizamos los lentes según su receta.",
  },
  {
    id: "hombre", label: "Hombre", path: "/lentes/hombre",
    title: "Lentes recetados para hombre en Costa Rica | Lentes Pura Vida",
    h1: "Lentes recetados para hombre",
    intro: "Lentes sobrios y livianos para usar todos los días. Escoja los que le gusten y le cotizamos los lentes graduados según su receta.",
    description: "Lentes recetados para hombre, hasta 60% menos que en la óptica, con envío a toda Costa Rica. Escoja el modelo y le cotizamos los lentes según su receta.",
  },
  {
    id: "unisex", label: "Unisex", path: "/lentes/unisex",
    title: "Lentes recetados unisex en Costa Rica | Lentes Pura Vida",
    h1: "Lentes recetados unisex",
    intro: "Modelos que se ven bien en cualquier cara. Escoja el suyo y le cotizamos los lentes según su receta.",
    description: "Lentes recetados unisex, hasta 60% menos que en la óptica, con envío a toda Costa Rica. Escoja el modelo y le cotizamos los lentes según su receta.",
  },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
export const framesIn = (id: CategoryId) => FRAMES.filter((f) => f.categories.includes(id));

/** Favorites first (frames the supplier data marks as popular), then spreadsheet order. */
export const featuredFrames = (n: number) => [...FRAMES].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, n);

/** Frame + color picks for composed photo tiles (frame-only shots, no people). */
export const pick = (slug: string, colorSlug?: string) => {
  const f = frameBySlug(slug) ?? FRAMES[0];
  return { frame: f, color: colorOf(f, colorSlug) };
};
