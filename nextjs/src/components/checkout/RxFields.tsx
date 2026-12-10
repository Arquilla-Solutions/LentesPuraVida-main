"use client";
// The receta choices (escribirla / por WhatsApp / no tengo) and the typed fields, from
// ../src/components/RxFields.astro. Same values and ranges as the server validator (RX in lib/store).
import { RX, signed } from "@/lib/store";
import type { RxMode, RxTyped } from "@/lib/cart";

export interface Eye { sph: string; cyl: string; axis: string; add: string }
export interface RxState { mode: RxMode; od: Eye; oi: Eye; pd: string; two: boolean; pdR: string; pdL: string }
export const newRx = (mode: RxMode = "typed"): RxState => ({
  mode, od: { sph: "0", cyl: "0", axis: "", add: "" }, oi: { sph: "0", cyl: "0", axis: "", add: "" }, pd: "", two: false, pdR: "", pdL: "",
});

/** Error keys for a typed receta ("od-axis", "oi-add", "pd-r", "zero"...). Empty = fine. */
export function rxErrors(r: RxState, needAdd: boolean): string[] {
  if (r.mode !== "typed") return [];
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

export function readRx(r: RxState, needAdd: boolean): RxTyped {
  const eye = (e: Eye) => {
    const cyl = Number(e.cyl);
    return { sph: Number(e.sph), cyl, axis: cyl !== 0 && e.axis ? Number(e.axis) : null, add: needAdd && e.add ? Number(e.add) : null };
  };
  const pd = r.two ? (r.pdR && r.pdL ? { right: Number(r.pdR), left: Number(r.pdL) } : null) : r.pd ? { single: Number(r.pd) } : null;
  return { od: eye(r.od), oi: eye(r.oi), pd };
}

const EYES = [{ id: "od", name: "Ojo derecho", short: "OD" }, { id: "oi", name: "Ojo izquierdo", short: "OI" }] as const;

export function RxFields({ p, value, onChange, needAdd, errors, labelledby, help = true }: {
  p: string; value: RxState; onChange: (r: RxState) => void; needAdd: boolean; errors: string[]; labelledby: string; help?: boolean;
}) {
  const set = (patch: Partial<RxState>) => onChange({ ...value, ...patch });
  const setEye = (k: "od" | "oi", patch: Partial<Eye>) => {
    const next = { ...value[k], ...patch };
    if (Number(next.cyl) === 0) next.axis = "";
    onChange({ ...value, [k]: next });
  };
  const err = (k: string) => errors.includes(k);
  const card = (mode: RxMode, name: string, hint: string) => (
    <label className={`choice-card${value.mode === mode ? " is-on" : ""}`}>
      <input type="radio" name={`${p}rx`} value={mode} checked={value.mode === mode} onChange={() => set({ mode })} />
      <span className="choice-body"><span className="choice-name">{name}</span><span className="choice-hint">{hint}</span></span>
    </label>
  );
  return (
    <fieldset className="choice" aria-labelledby={labelledby}>
      {card("typed", "La escribo aquí", "Copie los números de su receta. Toma un minuto.")}
      {value.mode === "typed" && (
        <div className="rx">
          {help && (
            <details className="rx-help">
              <summary>¿Dónde encuentro esto?</summary>
              <p>En su receta hay una tabla con dos filas: <strong>OD</strong> (ojo derecho) y <strong>OI</strong> (ojo izquierdo). Esfera puede decir ESF o SPH, Cilindro CIL o CYL, Eje AXIS y Adición ADD. Si una casilla está vacía, déjela en 0.00.</p>
            </details>
          )}
          {EYES.map((eye) => (
            <div key={eye.id} className="rx-eye" role="group" aria-labelledby={`rx-${p}${eye.id}`}>
              <p className="rx-eye-name" id={`rx-${p}${eye.id}`}>{eye.name} <span className="muted">({eye.short})</span></p>
              <div className="rx-grid">
                <div className="field">
                  <label htmlFor={`f-${p}${eye.id}-sph`}>Esfera</label>
                  <select id={`f-${p}${eye.id}-sph`} value={value[eye.id].sph} onChange={(e) => setEye(eye.id, { sph: e.currentTarget.value })}>
                    {RX.sph.map((v) => <option key={v} value={String(v)}>{v === 0 ? "0.00 (plano)" : signed(v)}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor={`f-${p}${eye.id}-cyl`}>Cilindro</label>
                  <select id={`f-${p}${eye.id}-cyl`} value={value[eye.id].cyl} onChange={(e) => setEye(eye.id, { cyl: e.currentTarget.value })}>
                    {RX.cyl.map((v) => <option key={v} value={String(v)}>{signed(v)}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor={`f-${p}${eye.id}-axis`}>Eje</label>
                  <select id={`f-${p}${eye.id}-axis`} value={value[eye.id].axis} disabled={Number(value[eye.id].cyl) === 0}
                    aria-invalid={err(`${eye.id}-axis`) || undefined} aria-describedby={err(`${eye.id}-axis`) ? `e-${p}${eye.id}-axis` : undefined}
                    onChange={(e) => setEye(eye.id, { axis: e.currentTarget.value })}>
                    <option value="">{Number(value[eye.id].cyl) === 0 ? "No aplica" : "Escoja"}</option>
                    {RX.axis.map((v) => <option key={v} value={String(v)}>{v}</option>)}
                  </select>
                </div>
                {needAdd && (
                  <div className="field">
                    <label htmlFor={`f-${p}${eye.id}-add`}>Adición</label>
                    <select id={`f-${p}${eye.id}-add`} value={value[eye.id].add}
                      aria-invalid={err(`${eye.id}-add`) || undefined} aria-describedby={err(`${eye.id}-add`) ? `e-${p}${eye.id}-add` : undefined}
                      onChange={(e) => setEye(eye.id, { add: e.currentTarget.value })}>
                      <option value="">Escoja</option>
                      {RX.add.map((v) => <option key={v} value={String(v)}>{signed(v)}</option>)}
                    </select>
                  </div>
                )}
              </div>
              {err(`${eye.id}-axis`) && <p className="field-err" id={`e-${p}${eye.id}-axis`}>Con cilindro, el eje es necesario. Está junto al cilindro en su receta.</p>}
              {err(`${eye.id}-add`) && <p className="field-err" id={`e-${p}${eye.id}-add`}>Para progresivos o lectura, escoja la adición (ADD).</p>}
            </div>
          ))}
          <div className="rx-pd">
            {!value.two ? (
              <div className="field">
                <label htmlFor={`f-${p}pd`}>Distancia pupilar (DP)</label>
                <select id={`f-${p}pd`} value={value.pd} onChange={(e) => set({ pd: e.currentTarget.value })}>
                  <option value="">No la tengo</option>
                  {RX.pd.map((v) => <option key={v} value={String(v)}>{v}</option>)}
                </select>
              </div>
            ) : (
              <div className="field-row">
                <div className="field">
                  <label htmlFor={`f-${p}pd-r`}>DP derecho</label>
                  <select id={`f-${p}pd-r`} value={value.pdR} onChange={(e) => set({ pdR: e.currentTarget.value })} aria-invalid={err("pd-two") && !value.pdR ? true : undefined}>
                    <option value="">Escoja</option>
                    {RX.pdHalf.map((v) => <option key={v} value={String(v)}>{v.toFixed(1)}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor={`f-${p}pd-l`}>DP izquierdo</label>
                  <select id={`f-${p}pd-l`} value={value.pdL} onChange={(e) => set({ pdL: e.currentTarget.value })} aria-invalid={err("pd-two") && !value.pdL ? true : undefined}>
                    <option value="">Escoja</option>
                    {RX.pdHalf.map((v) => <option key={v} value={String(v)}>{v.toFixed(1)}</option>)}
                  </select>
                </div>
              </div>
            )}
            <label className="rx-check">
              <input type="checkbox" checked={value.two} onChange={(e) => set({ two: e.currentTarget.checked })} />
              <span>Tengo dos números</span>
            </label>
            {err("pd-two") && <p className="field-err">Escoja los dos números de la distancia pupilar.</p>}
          </div>
          {err("zero") && <p className="field-err">Todos los valores están en 0.00. Copie los números de su receta, o escoja enviarla por WhatsApp.</p>}
        </div>
      )}
      {card("whatsapp", "Le mando una foto por WhatsApp", "Una foto clara de la receta, en el mismo chat del pedido.")}
      {card("none", "No la tengo, ayúdeme", "Le decimos dónde hacerse el examen. Mándenos el recibo y le rebajamos hasta $10.")}
    </fieldset>
  );
}
