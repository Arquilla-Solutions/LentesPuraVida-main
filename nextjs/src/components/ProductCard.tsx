// Catalog card, Warby style: a large cool-gray photo tile, then the model name (charcoal sans) and the frame price on one row,
// round color swatches (tap one to preview that color right on the card; the links then carry ?color=), and one
// outline "Escoger lentes" button. Server wrapper: it passes only the small front photo and swatch per color.
import { frameAlt, mainShot, type Frame } from "@/lib/catalog";
import { CardView, type CardColor } from "./ProductCardView";

const SIZES = "(min-width: 1240px) 300px, (min-width: 900px) 30vw, 46vw";

export function ProductCard({ frame, eager, sizes = SIZES, badge = false }: { frame: Frame; eager?: boolean; sizes?: string; badge?: boolean }) {
  const colors: CardColor[] = frame.colors.map((c) => ({ name: c.name, slug: c.slug, sw: c.swatch.bg, shot: mainShot(c), alt: frameAlt(frame, c, "vista frontal") }));
  return <CardView slug={frame.slug} name={frame.name} price={frame.price} colors={colors} badge={badge && frame.featured ? "Favorito" : undefined} eager={eager} sizes={sizes} />;
}
