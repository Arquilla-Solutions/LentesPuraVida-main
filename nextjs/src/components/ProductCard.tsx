// Catalog card: front photo (side view on hover or swipe), name, frame price, color dots. Nothing else.
import Link from "next/link";
import { altShot, mainShot, type Frame } from "@/lib/catalog";
import { FramePhoto } from "./FramePhoto";

const SIZES = "(min-width: 1240px) 290px, (min-width: 900px) 23vw, 46vw";

export function ProductCard({ frame, eager }: { frame: Frame; eager?: boolean }) {
  const first = frame.colors[0];
  const front = mainShot(first);
  const side = altShot(first);
  const shown = frame.colors.slice(0, 4);
  return (
    <Link href={`/lentes/${frame.slug}`} className="card">
      <div className="card-media">
        <div className="card-track">
          {front && (
            <div className="card-shot">
              <FramePhoto shot={front} alt={`Lentes ${frame.name} color ${first.name.toLowerCase()}, de frente`} sizes={SIZES} eager={eager} />
            </div>
          )}
          {side && (
            <div className="card-shot">
              <FramePhoto shot={side} alt={`Lentes ${frame.name} de lado`} sizes={SIZES} />
            </div>
          )}
        </div>
        {side && <div className="card-dots" aria-hidden="true"><span /><span /></div>}
      </div>
      <div className="card-body">
        <div className="card-row">
          <h3 className="card-name">{frame.name}</h3>
          <p className="price">
            <span className="price-now">${frame.price}</span>
          </p>
        </div>
        <div className="card-meta">
          <span className="swatches" aria-label={`${frame.colors.length} ${frame.colors.length === 1 ? "color" : "colores"}: ${frame.colors.map((c) => c.name).join(", ")}`}>
            {shown.map((c) => (
              <span key={c.slug} className="swatch" style={{ background: c.swatch.bg }} title={c.name} />
            ))}
            {frame.colors.length > shown.length && <span className="swatch-more">+{frame.colors.length - shown.length}</span>}
          </span>
          <span>En óptica ${frame.comparePrice}+</span>
        </div>
      </div>
    </Link>
  );
}
