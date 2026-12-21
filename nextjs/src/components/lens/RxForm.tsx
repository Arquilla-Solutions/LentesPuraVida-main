"use client";
// The typed receta in the lens panel: one table per pair, OD / OI rows with Esfera, Cilindro and Eje, an
// Adición row for progresivos and lectura, then DP (one number, or two with "Tengo 2 números").
// Same values and ranges as the server validator (RX in lib/store, EyeBuyDirect's ranges).
import { RX, signed, type RxTyped } from "@/lib/store";

export interface Eye { sph: string; cyl: string; axis: string; add: string }
export interface RxState { od: Eye; oi: Eye; pd: string; two: boolean; pdR: string; pdL: string }

const blankEye = (): Eye => ({ sph: "0", cyl: "0", axis: "", add: "" });
export const newRx = (): RxState => ({ od: blankEye(), oi: blankEye(), pd: "", two: false, pdR: "", pdL: "" });

/** A saved receta back into form values (editing a cart line). */
export function rxToState(rx: RxTyped | null | undefined): RxState {
  if (!rx) return newRx();
  const eye = (e: RxTyped["od"]): Eye => ({ sph: String(e.sph), cyl: String(e.cyl), axis: e.axis == null ? "" : String(e.axis), add: e.add == null ? "" : String(e.add) });
  const two = !!rx.pd && !("single" in rx.pd);
  return {
    od: eye(rx.od), oi: eye(rx.oi), two,
    pd: rx.pd && "single" in rx.pd ? String(rx.pd.single) : "",
    pdR: rx.pd && "right" in rx.pd ? String(rx.pd.right) : "",
    pdL: rx.pd && "left" in rx.pd ? String(rx.pd.left) : "",
  };
}

/** Error keys ("od-axis", "oi-add", "pd-two", "zero"). Empty = fine. */
export function rxErrors(r: RxState, needAdd: boolean): string[] {
  const out: string[] = [];
  for (const k of ["od", "oi"] as const) {
    if (Number(r[k].cyl) !== 0 && !r[k].axis) out.push(`${k}-axis`);
    if (needAdd && !r[k].add) out.push(`${k}-add`);
  }
  if (r.two && (!r.pdR || !r.pdL)) out.push("pd-two");
  const allZero = [r.od, r.oi].every((e) => Number(e.sph) === 0 && Number(e.cyl) === 0) && !(needAdd && (r.od.add || r.oi.add));
  if (allZero) out.push("zero");
  return out;
}

/** Not errors, but worth a second look before saving. */
export function rxWarnings(r: RxState): string[] {
  const a = Number(r.od.sph), b = Number(r.oi.sph);
  const out: string[] = [];
  if (a * b < 0) out.push("Un ojo tiene esfera + y el otro −. Pasa, pero es poco común: revise que copió bien.");
  if (Math.abs(a - b) >= 3) out.push("Hay más de 3 puntos de diferencia entre un ojo y el otro. Revise que copió bien.");
  return out;
}

export function readRx(r: RxState, needAdd: boolean): RxTyped {
  const eye = (e: Eye) => {
    const cyl = Number(e.cyl);
    return { sph: Number(e.sph), cyl, axis: cyl !== 0 && e.axis ? Number(e.axis) : null, add: needAdd && e.add ? Number(e.add) : null };
  };
  const pd = r.two ? (r.pdR && r.pdL ? { right: Number(r.pdR), left: Number(r.pdL) } : null) : r.pd ? { single: Number(r.pd) } : null;
  return { od: eye(r.od), oi: eye(r.oi), pd };
}

const EYES = [{ id: "od", short: "OD", name: "derecho" }, { id: "oi", short: "OI", name: "izquierdo" }] as const;
const ERR_TEXT: Record<string, string> = {
  "od-axis": "Ojo derecho: con cilindro, el eje es necesario. Está junto al cilindro en su receta.",
  "oi-axis": "Ojo izquierdo: con cilindro, el eje es necesario. Está junto al cilindro en su receta.",
  "od-add": "Escoja la adición (ADD) del ojo derecho.",
  "oi-add": "Escoja la adición (ADD) del ojo izquierdo.",
  "pd-two": "Escoja los dos números de la distancia pupilar.",
  zero: "Todo está en 0.00. Copie los números de su receta, o escoja mandarla por WhatsApp.",
};

export function RxForm({ value, onChange, needAdd, errors }: { value: RxState; onChange: (r: RxState) => void; needAdd: boolean; errors: string[] }) {
  const set = (patch: Partial<RxState>) => onChange({ ...value, ...patch });
  const setEye = (k: "od" | "oi", patch: Partial<Eye>) => {
    const next = { ...value[k], ...patch };
    if (Number(next.cyl) === 0) next.axis = "";
    onChange({ ...value, [k]: next });
  };
  const bad = (k: string) => errors.includes(k) || undefined;
  const warnings = rxWarnings(value);
  return (
    // ph-no-capture: the receta never shows up in PostHog recordings or click data.
    <div className="rxf ph-no-capture">
      <div className="rxf-table" role="group" aria-label="Receta">
        <span aria-hidden="true" />
        <span className="rxf-col" aria-hidden="true">Esfera<small>SPH</small></span>
        <span className="rxf-col" aria-hidden="true">Cilindro<small>CYL</small></span>
        <span className="rxf-col" aria-hidden="true">Eje<small>AXIS</small></span>
        {EYES.map((eye) => (
          <div key={eye.id} className="rxf-row">
            <span className="rxf-eye"><strong>{eye.short}</strong><small>{eye.name}</small></span>
            <select aria-label={`Esfera, ojo ${eye.name}`} value={value[eye.id].sph} onChange={(e) => setEye(eye.id, { sph: e.currentTarget.value })}>
              {RX.sph.map((v) => <option key={v} value={String(v)}>{v === 0 ? "0.00 / Plano" : signed(v)}</option>)}
            </select>
            <select aria-label={`Cilindro, ojo ${eye.name}`} value={value[eye.id].cyl} onChange={(e) => setEye(eye.id, { cyl: e.currentTarget.value })}>
              {RX.cyl.map((v) => <option key={v} value={String(v)}>{signed(v)}</option>)}
            </select>
            <select aria-label={`Eje, ojo ${eye.name}`} value={value[eye.id].axis} disabled={Number(value[eye.id].cyl) === 0}
              aria-invalid={bad(`${eye.id}-axis`)} onChange={(e) => setEye(eye.id, { axis: e.currentTarget.value })}>
              <option value="">{Number(value[eye.id].cyl) === 0 ? "--" : "Eje"}</option>
              {RX.axis.map((v) => <option key={v} value={String(v)}>{v}</option>)}
            </select>
          </div>
        ))}
        <span className="rxf-sep" aria-hidden="true" />
        {(needAdd || value.two) && (
          <div className="rxf-row" aria-hidden="true">
            <span />
            <span className="rxf-col">Derecho<small>OD</small></span>
            <span className="rxf-col">Izquierdo<small>OI</small></span>
            <span />
          </div>
        )}
        {needAdd && (
          <div className="rxf-row">
            <span className="rxf-eye"><strong>ADD</strong><small>adición</small></span>
            {EYES.map((eye) => (
              <select key={eye.id} aria-label={`Adición, ojo ${eye.name}`} value={value[eye.id].add} aria-invalid={bad(`${eye.id}-add`)}
                onChange={(e) => setEye(eye.id, { add: e.currentTarget.value })}>
                <option value="">--</option>
                {RX.add.map((v) => <option key={v} value={String(v)}>{signed(v)}</option>)}
              </select>
            ))}
            <span />
          </div>
        )}
        <div className="rxf-row">
          <span className="rxf-eye"><strong>DP</strong><small>pupilar</small></span>
          {!value.two ? (
            <>
              <select aria-label="Distancia pupilar" value={value.pd} onChange={(e) => set({ pd: e.currentTarget.value })}>
                <option value="">No sé</option>
                {RX.pd.map((v) => <option key={v} value={String(v)}>{v}</option>)}
              </select>
              <span />
            </>
          ) : (
            <>
              <select aria-label="Distancia pupilar, ojo derecho" value={value.pdR} aria-invalid={(errors.includes("pd-two") && !value.pdR) || undefined} onChange={(e) => set({ pdR: e.currentTarget.value })}>
                <option value="">--</option>
                {RX.pdHalf.map((v) => <option key={v} value={String(v)}>{v.toFixed(1)}</option>)}
              </select>
              <select aria-label="Distancia pupilar, ojo izquierdo" value={value.pdL} aria-invalid={(errors.includes("pd-two") && !value.pdL) || undefined} onChange={(e) => set({ pdL: e.currentTarget.value })}>
                <option value="">--</option>
                {RX.pdHalf.map((v) => <option key={v} value={String(v)}>{v.toFixed(1)}</option>)}
              </select>
            </>
          )}
          <span />
        </div>
      </div>
      <label className="rxf-check">
        <input type="checkbox" checked={value.two} onChange={(e) => set({ two: e.currentTarget.checked })} />
        <span>Tengo 2 números de DP</span>
      </label>
      <p className="rxf-help">Si una casilla de su receta está vacía, déjela en 0.00. Si no sabe su DP, déjela así: se la ayudamos a medir por WhatsApp.</p>
      {errors.length > 0 && (
        <ul className="rxf-errors" role="alert">{errors.map((k) => <li key={k}>{ERR_TEXT[k] ?? k}</li>)}</ul>
      )}
      {!errors.length && warnings.length > 0 && <ul className="rxf-warn" role="status">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
    </div>
  );
}
