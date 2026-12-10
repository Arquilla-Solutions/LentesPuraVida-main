"use client";
// Lens type (one) then extras (any; fotocromáticos and polarizados exclude each other). No prices:
// everything is quoted by WhatsApp from the receta. Used on the product page and in the cart's edit panel.
import { EXTRAS, LENSES } from "@/lib/store";
import { toggleExtra } from "@/lib/cart";

export function LensPicker({ id, lens, extras, onLens, onExtras, compact, lensError }: {
  id: string; lens: string; extras: string[]; onLens: (v: string) => void; onExtras: (v: string[]) => void; compact?: boolean; lensError?: boolean;
}) {
  return (
    <div className={`lp${compact ? " lp--compact" : ""}`}>
      <fieldset className="lp-fs" id={`${id}-lens`} aria-describedby={lensError ? `${id}-lens-err` : undefined}>
        <legend className="lp-legend"><span className="lp-step" aria-hidden="true">1</span> Tipo de lente</legend>
        <div className="lp-grid">
          {LENSES.map((l) => (
            <label key={l.id} className="lp-card">
              <input type="radio" name={`${id}-lens`} value={l.id} checked={lens === l.id} onChange={() => onLens(l.id)} />
              <span className="lp-name">{l.label}</span>
              {!compact && <span className="lp-hint">{l.hint}</span>}
            </label>
          ))}
        </div>
        {lensError && <p className="field-err" id={`${id}-lens-err`} role="alert">Escoja el tipo de lente. Si no sabe, toque “No estoy seguro”.</p>}
      </fieldset>
      <fieldset className="lp-fs">
        <legend className="lp-legend"><span className="lp-step" aria-hidden="true">2</span> Extras <span className="muted">(opcional)</span></legend>
        <div className="lp-list">
          {EXTRAS.map((x) => (
            <label key={x.id} className="lp-check">
              <input type="checkbox" name={`${id}-extras`} value={x.id} checked={extras.includes(x.id)} onChange={(e) => onExtras(toggleExtra(extras, x.id, e.currentTarget.checked))} />
              <span className="lp-box" aria-hidden="true" />
              <span><span className="lp-name">{x.label}</span>{!compact && <span className="lp-hint"> · {x.hint}</span>}</span>
            </label>
          ))}
        </div>
        {!compact && <p className="lp-note small muted">Fotocromáticos y polarizados no van juntos: si escoge uno, quitamos el otro.</p>}
      </fieldset>
    </div>
  );
}
