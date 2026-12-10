// Plain-text trust line under the hero. No icons, no boxes. Wording lives in src/data/content.ts.
import { TRUST_ITEMS } from "@/data/content";

export function TrustStrip() {
  return (
    <div className="trust" aria-label="Por qué comprar aquí">
      <div className="wrap">
        <ul>
          {TRUST_ITEMS.map((t, i) => (
            <li key={t}>
              <span>{i === 0 && <span className="stars" aria-hidden="true">★</span>}{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
