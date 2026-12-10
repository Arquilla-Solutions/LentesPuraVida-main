// Catalog card, retail style: photo on a light panel (side view on hover or swipe), name and frame price on one
// line, color dots, and the óptica comparison. `deal` adds the "Ahorre $X" badge from the same comparison data
// (never an invented discount).
import Link from "next/link";
import { altShot, mainShot, type Frame } from "@/lib/catalog";
import { FramePhoto } from "./FramePhoto";

const SIZES = "(min-width: 1240px) 240px, (min-width: 900px) 22vw, 46vw";

export function ProductCard({ frame, eager, deal, sizes = SIZES }: { frame: Frame; eager?: boolean; deal?: boolean; sizes?: string }) {
  const first = frame.colors[0];
  const front = mainShot(first);
  const side = altShot(first);
  const shown = frame.colors.slice(0, 5);
  return (
    <Link href={`/lentes/${frame.slug}`} className="card">
      <div className="card-media">
        {deal && <span className="card-badge">Ahorre ${frame.comparePrice - frame.price}</span>}
        <div className="card-track">
          {front && (
            <div className="card-shot">
              <FramePhoto shot={front} alt={`Lentes ${frame.name} color ${first.name.toLowerCase()}, de frente`} sizes={sizes} eager={eager} />
            </div>
          )}
          {side && (
            <div className="card-shot">
              <FramePhoto shot={side} alt={`Lentes ${frame.name} de lado`} sizes={sizes} />
            </div>
          )}
        </div>
        {side && <div className="card-dots" aria-hidden="true"><span /><span /></div>}
      </div>
      <div className="card-body">
        <h3 className="card-name">{frame.name} <span className="price-now num">${frame.price}</span></h3>
        <span className="swatches" aria-label={`${frame.colors.length} ${frame.colors.length === 1 ? "color" : "colores"}: ${frame.colors.map((c) => c.name).join(", ")}`}>
          {shown.map((c) => (
            <span key={c.slug} className="swatch" style={{ background: c.swatch.bg }} title={c.name} />
          ))}
          {frame.colors.length > shown.length && <span className="swatch-more">+{frame.colors.length - shown.length}</span>}
        </span>
        <p className="card-compare">En óptica <span className={deal ? "price-was" : undefined}>${frame.comparePrice}+</span></p>
      </div>
    </Link>
  );
}
