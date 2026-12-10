// Home merchandising in ONE list: hero banners, category tiles, shape row, price tiles and promo tiles.
// Each entry has a frame-only photo (`frame` + `color` slugs from the catalog). Banners and promo tiles also set
// `personPhoto` (a key of PEOPLE): the tile then shows that lifestyle photo instead of the frame. To swap in your
// own model photos: add them to scripts/build-people.mjs (or drop the AVIF/WebP files in public/people/ with the
// same names), list them in PEOPLE and point `personPhoto` at them. Product and category images stay frame-only.
// Never the supplier's "on man" / "on woman" files.
// Copy rules: usted, percentage savings only in banners (plus "desde $30"), no invented discounts.
import { EXAM_DISCOUNT, FREE_SHIP } from "@/lib/site";

/** Lifestyle photos in public/people/<key>-<width>.avif|webp (Pexels License, credits in BUILD_NOTES.md). */
export const PEOPLE = {
  "mujer-rizos": { widths: [480, 800, 1200], w: 1200, h: 900, alt: "Mujer sonriente con lentes recetados" },
  "hombre-barba": { widths: [480, 800, 1200], w: 1200, h: 900, alt: "Hombre sonriente con lentes recetados de metal" },
  "senor-sonrie": { widths: [480, 800, 1200], w: 1200, h: 900, alt: "Señor sonriente con lentes recetados" },
  "mujer-lentes": { widths: [400, 700], w: 700, h: 700, alt: "Mujer acomodándose sus lentes redondos" },
  "joven-sonrie": { widths: [400, 700], w: 700, h: 700, alt: "Joven sonriente con lentes recetados" },
} as const;
export type PersonKey = keyof typeof PEOPLE;

export interface MerchImage {
  frame: string;            // catalog slug
  color?: string;           // color slug (first color if empty)
  alt: string;
  personPhoto?: PersonKey;  // lifestyle photo instead of the frame (banners and promo tiles only)
  focus?: string;           // CSS object-position for the person photo, e.g. "50% 30%"
}
/** Crisp palette: white pages, the logo green as the one brand color, amber for buttons and badges, light tints. */
export type Tone = "green" | "amber" | "mist" | "mint";

export interface Banner extends MerchImage { tone: Tone; title: string; text: string; cta: string; href: string; tag?: string }
export const BANNERS: Banner[] = [
  {
    tone: "green", frame: "november", color: "tortoise", alt: "Mujer sonriente con lentes recetados", personPhoto: "mujer-rizos", focus: "50% 30%",
    title: "Lentes recetados hasta 60% menos que en la óptica.",
    text: "Hechos en EE.UU. con su receta exacta y enviados a su casa.",
    cta: "Ver lentes", href: "/lentes", tag: "Desde $30",
  },
  {
    tone: "mist", frame: "milo", color: "matte-navy", alt: "Hombre con lentes recetados de metal", personPhoto: "hombre-barba", focus: "50% 40%",
    title: "¿Mucho tiempo frente a la pantalla?",
    text: "Agregue filtro de luz azul o antirreflejo a cualquier modelo. Se cotiza con su receta.",
    cta: "Ver tipos de lentes", href: "/lentes-y-tratamientos",
  },
  {
    tone: "amber", frame: "delaware", color: "tortoise", alt: "Señor sonriente con lentes recetados", personPhoto: "senor-sonrie", focus: "50% 30%",
    title: "Escoja aquí. Le cotizamos por WhatsApp.",
    text: "Una persona revisa su receta y le manda el total. Paga por SINPE Móvil o transferencia.",
    cta: "Cómo funciona", href: "/como-funciona",
  },
];

export interface CategoryTile extends MerchImage { id: "mujer" | "hombre" | "unisex"; tone: Tone; text: string }
export const CATEGORY_TILES: CategoryTile[] = [
  { id: "mujer", tone: "mist", frame: "district", color: "matte-pink", alt: "Lentes District rosado mate", text: "Formas finas y colores con personalidad." },
  { id: "hombre", tone: "mist", frame: "warren", color: "matte-navy", alt: "Lentes Warren azul mate", text: "Sobrios, livianos y para todos los días." },
  { id: "unisex", tone: "mist", frame: "versus", color: "matte-tortiose", alt: "Lentes Versus carey mate", text: "Modelos que se ven bien en cualquier cara." },
];

// Shape and style row: each links to a REAL catalog filter (?forma=, ?material=, ?color=).
export interface ShapeTile extends MerchImage { label: string; href: string }
export const SHAPE_TILES: ShapeTile[] = [
  { label: "Rectangulares", href: "/lentes?forma=rectangulares", frame: "structure", color: "black", alt: "" },
  { label: "Cuadrados", href: "/lentes?forma=cuadrados", frame: "warren", color: "black", alt: "" },
  { label: "Redondos", href: "/lentes?forma=redondos", frame: "potter", color: "matte-black", alt: "" },
  { label: "Metal", href: "/lentes?material=metal", frame: "chistopol", color: "black", alt: "" },
  { label: "Carey", href: "/lentes?color=carey", frame: "sutherlin", color: "tortoise", alt: "" },
  { label: "Transparentes", href: "/lentes?color=transparente", frame: "versus", color: "clear", alt: "" },
];

// Price tiles: ?precio= is a pure UI filter on /lentes (frame price without graduation).
export interface PriceTile extends MerchImage { tone: Tone; big: string; title: string; text: string; cta: string; href: string }
export const PRICE_TILES: PriceTile[] = [
  { tone: "mist", big: "Menos de $40", title: "Lentes de $30", text: "Modelos clásicos a precio fijo, sin graduación.", cta: "Ver lentes de $30", href: "/lentes?precio=30", frame: "bandon", color: "navy", alt: "Lentes Bandon azul" },
  { tone: "mist", big: "$45", title: "Lentes de $45", text: "Más formas y colores. En una óptica, desde $110.", cta: "Ver lentes de $45", href: "/lentes?precio=45", frame: "danny", color: "green", alt: "Lentes Danny verde" },
  { tone: "mist", big: "Hasta 60% menos", title: "Todos los modelos", text: "El mismo estilo que en la óptica, por mucho menos.", cta: "Ver todos los lentes", href: "/lentes", frame: "drums", color: "red", alt: "Lentes Drums rojo" },
];

export interface PromoTile extends MerchImage { tone: Tone; kicker: string; title: string; text: string; cta: string; href?: string; wa?: "exam" | "general" }
export const PROMO_TILES: PromoTile[] = [
  {
    tone: "green", kicker: "Examen de la vista", title: `Le rebajamos $${EXAM_DISCOUNT}`,
    text: `Mándenos el recibo de su examen de la vista y le rebajamos hasta $${EXAM_DISCOUNT} de sus lentes.`,
    cta: "Mandar el recibo", wa: "exam", frame: "moody", color: "matte-gray", alt: "Mujer acomodándose sus lentes redondos", personPhoto: "mujer-lentes", focus: "50% 35%",
  },
  {
    tone: "amber", kicker: "Para toda la familia", title: `Envío gratis desde $${FREE_SHIP}`,
    text: `En pedidos de $${FREE_SHIP} o más el envío va por nuestra cuenta, a cualquiera de las 7 provincias.`,
    cta: "Ver lentes", href: "/lentes", frame: "glider", color: "olive-green", alt: "Joven sonriente con lentes recetados", personPhoto: "joven-sonrie", focus: "50% 40%",
  },
];
