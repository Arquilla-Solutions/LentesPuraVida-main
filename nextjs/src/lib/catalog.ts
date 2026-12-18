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
    title: "Lentes graduados para mujer en Costa Rica | Lentes Pura Vida",
    h1: "Lentes recetados para mujer",
    intro: "Lentes de plástico y metal en formas clásicas y modernas. Escoja los que le gusten y le cotizamos los lentes graduados según su receta.",
    description: "Lentes graduados para mujer: redondos, cuadrados y rectangulares, hasta 60% menos que en la óptica. Envío a toda Costa Rica y cotización por WhatsApp.",
  },
  {
    id: "hombre", label: "Hombre", path: "/lentes/hombre",
    title: "Lentes graduados para hombre en Costa Rica | Lentes Pura Vida",
    h1: "Lentes recetados para hombre",
    intro: "Lentes sobrios y livianos para usar todos los días. Escoja los que le gusten y le cotizamos los lentes graduados según su receta.",
    description: "Lentes graduados para hombre, de plástico y metal, hasta 60% menos que en la óptica. Envío a toda Costa Rica; le cotizamos según su receta por WhatsApp.",
  },
  {
    id: "unisex", label: "Unisex", path: "/lentes/unisex",
    title: "Lentes graduados unisex en Costa Rica | Lentes Pura Vida",
    h1: "Lentes recetados unisex",
    intro: "Modelos que se ven bien en cualquier cara. Escoja el suyo y le cotizamos los lentes según su receta.",
    description: "Lentes graduados unisex que se ven bien en cualquier cara, hasta 60% menos que en la óptica. Envío a toda Costa Rica; le cotizamos según su receta.",
  },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
export const framesIn = (id: CategoryId) => FRAMES.filter((f) => f.categories.includes(id));

/** Favorites first (frames the supplier data marks as popular), then spreadsheet order. */
export const featuredFrames = (n: number) => [...FRAMES].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, n);

/** Home "Modelos favoritos": the $45 models only (Sebastian 2026-12-18), favorites first, then spreadsheet order. */
export const FAVORITE_PRICE = 45;
export const homeFavorites = (n = 6) => featuredFrames(FRAMES.length).filter((f) => f.price === FAVORITE_PRICE).slice(0, n);

/** Frame + color picks for composed photo tiles (frame-only shots, no people). */
export const pick = (slug: string, colorSlug?: string) => {
  const f = frameBySlug(slug) ?? FRAMES[0];
  return { frame: f, color: colorOf(f, colorSlug) };
};

// ---------- Filters (same groups as ../src/lib/catalog.ts) ----------

/** Simple shape groups for the catalog filter. */
export const shapeGroup = (shape: string) => {
  const s = shape.toLowerCase();
  if (s.startsWith("redondo") || s === "ovalado") return "Redondos";
  if (s === "cuadrado") return "Cuadrados";
  return "Rectangulares";
};
/** "Mixto (plástico y metal)" counts as metal. */
export const materialGroup = (material: string) => (material.startsWith("Mixto") ? "Metal" : material);

export const COLOR_FAMILIES: Array<{ id: string; label: string; test: RegExp; sw: string }> = [
  { id: "negro", label: "Negro", test: /^negro/i, sw: "#16161a" },
  { id: "carey", label: "Carey y café", test: /^(carey|marr|beige)/i, sw: "linear-gradient(135deg,#7a3f1a 0%,#3a1a0a 50%,#a86b3a 100%)" },
  { id: "transparente", label: "Transparente y blanco", test: /^(transparente|gris transparente|blanco)/i, sw: "linear-gradient(135deg,#f0eee9 0%,#d4cfc4 100%)" },
  { id: "gris", label: "Gris", test: /^gris/i, sw: "#6c6e7a" },
  { id: "azul", label: "Azul", test: /^azul/i, sw: "#2f4f86" },
  { id: "verde", label: "Verde", test: /^(verde|menta)/i, sw: "#3f6b4a" },
  { id: "rosa", label: "Rosa y rojo", test: /^(rosa|rojo|borgo|floral)/i, sw: "#c4607a" },
  { id: "amarillo", label: "Amarillo y naranja", test: /^(amarillo|naranja)/i, sw: "#e2b24f" },
];
export const familiesOf = (f: Frame) => [...new Set(f.colors.map((c) => COLOR_FAMILIES.find((x) => x.test.test(c.name))?.id).filter(Boolean) as string[])];

/** Slim per-frame data the catalog filter needs in the browser (no photos). */
export const filterData = (list: Frame[]) =>
  list.map((f, i) => ({ slug: f.slug, name: f.name, price: f.price, featured: f.featured, order: i, shape: shapeGroup(f.shape), material: materialGroup(f.material), families: familiesOf(f) }));
export type FilterFrame = ReturnType<typeof filterData>[number];

/** The category for breadcrumbs: Unisex when a frame is in all of them (every visible frame today). */
export const mainCategory = (f: Frame) => (f.categories.includes("unisex") ? CATEGORIES[2] : CATEGORIES.find((c) => f.categories.includes(c.id)) ?? CATEGORIES[2]);

/** Colors for the cart: name, small front thumbnail, swatch. */
export const cartColors = (f: Frame) => f.colors.map((c) => ({ n: c.name, t: mainShot(c).avifSm ?? mainShot(c).avif, b: c.swatch.bg }));

export const breadcrumbJsonLd = (site: string, crumbs: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site}${c.path}` })),
});

// ---------- SEO helpers: shape words and descriptive alt text ----------

const SHAPE_PLURAL: Record<string, string> = { Rectangular: "rectangulares", Cuadrado: "cuadrados", Redondo: "redondos", Ovalado: "ovalados" };
/** "Rectangular" -> "rectangulares" (as in "lentes rectangulares"). */
export const shapePlural = (shape: string) => SHAPE_PLURAL[shape] ?? shape.toLowerCase();
const MATERIAL_WORDS: Record<string, string> = { "Plástico": "plástico", "Metal": "metal", "Mixto (plástico y metal)": "plástico y metal" };
export const materialWords = (material: string) => MATERIAL_WORDS[material] ?? material.toLowerCase();
/** Alt text for a frame photo, e.g. "Lentes Bandon rectangulares de plástico, color negro, vista frontal". */
export const frameAlt = (f: Frame, c: FrameColor, view: string) =>
  `Lentes ${f.name} ${shapePlural(f.shape)} de ${materialWords(f.material)}, color ${c.name.toLowerCase()}, ${view}`;
