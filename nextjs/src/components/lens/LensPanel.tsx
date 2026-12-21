"use client";
// The lens panel, step by step like EyeBuyDirect's: 1 Uso, 2 Receta (escribirla, foto o después por WhatsApp),
// 3 Color del lente, 4 Grosor (plus optional antirreflejo, anti-rayones, UV), 5 Resumen, then Agregar al carrito.
// Right side panel on desktop, full screen on phones. "Sin receta" skips the receta and the Grosor step, so its
// coatings too. No lens prices anywhere: the summary says once that the lens price is confirmed by WhatsApp.
// Loaded on the first open by LensPanelHost. PostHog: lens_builder_step on every view, lens_builder_closed when it
// is closed without adding, added_to_cart next to the Pixel AddToCart (ids only, never the receta).
import { useEffect, useRef, useState } from "react";
import { RxText, keepDots } from "../RxText";
import { addItem, describeRx, getItems, money, updateItem, type PairRx } from "@/lib/cart";
import type { LensTarget } from "@/lib/lens-panel";
import { COATINGS, LENSES, LENSES_WITH_ADD, THICKNESS, TINTS, coatingsOf, extraLabel, lensExtras, lensIndexFor, thickAllowed, lensLabel, otherExtras, thickLabel, thickOf, tintLabel, tintOf, type RxMode } from "@/lib/store";
import { prunePhotos, savePhoto, getPhoto } from "@/lib/rx-photo";
import { capture } from "@/lib/posthog";
import { track } from "@/lib/tracking";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "../Button";
import { CheckIcon, ChevronIcon, CloseIcon } from "../Icons";
import { RxForm, newRx, readRx, rxErrors, rxToState, type RxState } from "./RxForm";

type View = "uso" | "receta" | "rx-typed" | "rx-photo" | "color" | "grosor" | "resumen";
const STEP_OF: Record<View, string> = { uso: "uso", receta: "receta", "rx-typed": "receta", "rx-photo": "receta", color: "color", grosor: "grosor", resumen: "resumen" };
const TITLES: Record<View, string> = {
  uso: "¿Para qué los va a usar?",
  receta: "¿Cómo nos da su receta?",
  "rx-typed": "Escriba su receta",
  "rx-photo": "Foto de su receta",
  color: "Color del lente",
  grosor: "Grosor del lente",
  resumen: "Resumen de sus lentes",
};
// Optional coatings on the Grosor step (ids in COATINGS, lib/store). Quoted by WhatsApp with the lenses, no price here.
const COAT_OPTS: { id: (typeof COATINGS)[number]; label: string; hint: string }[] = [
  { id: "antirreflejo", label: "Agregar antirreflejo", hint: "Opcional. Menos reflejos de noche, al manejar y en pantallas." },
  { id: "antirayones", label: "Agregar tratamiento anti-rayones", hint: "Opcional. Protege el lente de los rayones del día a día." },
  { id: "uv", label: "Agregar protección UV", hint: "Opcional. Bloquea los rayos ultravioleta del sol." },
];
const RX_METHODS: { id: Exclude<RxMode, "none">; label: string; hint: string }[] = [
  { id: "typed", label: "Escribirla ahora", hint: "Copie los números de su receta. Toma un minuto." },
  { id: "photo", label: "Subir foto de la receta", hint: "Tómele una foto clara. Nos la manda por WhatsApp al terminar." },
  { id: "whatsapp", label: "Enviarla después por WhatsApp", hint: "Siga con el pedido y nos la manda en el chat." },
];

function Option({ label, hint, on, onPick, off }: { label: string; hint: string; on: boolean; onPick: () => void; off?: string }) {
  return (
    <button type="button" className={`lx-opt${on ? " is-on" : ""}`} aria-pressed={on} onClick={onPick} disabled={!!off}>
      <span className="lx-opt-text"><span className="lx-opt-name">{label}</span><span className="lx-opt-hint">{off || hint}</span></span>
      <span className="lx-opt-mark" aria-hidden="true">{on ? <CheckIcon size={18} /> : <ChevronIcon size={18} />}</span>
    </button>
  );
}

export default function LensPanel({ target, onClose, closing }: { target: LensTarget; onClose: () => void; closing?: boolean }) {
  const editing = !!target.itemId;
  const [lens, setLens] = useState(target.lens ?? "");
  const [tint, setTint] = useState(tintOf(target.extras ?? []));
  const [thick, setThick] = useState(thickOf(target.extras ?? []));
  const [coats, setCoats] = useState<string[]>(coatingsOf(target.extras ?? []));
  const [mode, setMode] = useState<RxMode | "">(target.rx && target.lens !== "sinreceta" ? target.rx.prescription : "");
  const [rx, setRx] = useState<RxState>(rxToState(target.rx?.rx));
  const [rxErr, setRxErr] = useState<string[]>([]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoErr, setPhotoErr] = useState("");
  const [view, setView] = useState<View>(editing && target.lens ? "resumen" : "uso");
  const [fromSummary, setFromSummary] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const noRx = lens === "sinreceta";
  const kept = otherExtras(target.extras ?? []).filter((e) => !(COATINGS as readonly string[]).includes(e));
  const coatsNow = noRx ? [] : coatingsOf(coats);
  const toggleCoat = (id: string, on: boolean) => setCoats((c) => (on ? [...c.filter((x) => x !== id), id] : c.filter((x) => x !== id)));
  const needAdd = LENSES_WITH_ADD.includes(lens);
  // A typed receta decides the thinnest lens (EyeBuyDirect's index rule, lensIndexFor in lib/store). The pick is
  // raised to it without overwriting what the customer chose, so a weaker receta later brings their choice back.
  const minThick = !noRx && mode === "typed" && !rxErrors(rx, needAdd).length ? lensIndexFor(readRx(rx, needAdd)).min : "estandar";
  const forced = minThick !== "estandar";
  const thickNow = thickAllowed(minThick, thick) ? thick : minThick;
  const steps = noRx ? ["uso", "color", "resumen"] : ["uso", "receta", "color", "grosor", "resumen"];
  const stepN = steps.indexOf(STEP_OF[view]) + 1;
  const thumb = target.colors.find((c) => c.n === target.color)?.t ?? target.colors[0]?.t ?? "";
  // Slide direction for the step animation, decided once per view change (back = a lower step number).
  const moved = useRef({ view, n: stepN, dir: "fwd" });
  if (moved.current.view !== view) moved.current = { view, n: stepN, dir: stepN < moved.current.n ? "back" : "fwd" };

  // Closing without adding (X, scrim, Esc) counts as lens_builder_closed, with the step it was on.
  const added = useRef(false);
  const lastView = useRef(view);
  lastView.current = view;
  const dismiss = useRef(() => {});
  dismiss.current = () => {
    if (!added.current) capture("lens_builder_closed", { slug: target.slug, last_step: lastView.current, editing });
    onClose();
  };
  const close = () => dismiss.current();

  // Lock the page, Esc closes, focus the panel on open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismiss.current();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, []);
  // New view: back to the top, focus its title (screen readers hear the step).
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    title.current?.focus({ preventScroll: true });
    capture("lens_builder_step", { slug: target.slug, step: view, number: stepN, direction: moved.current.dir, editing });
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps
  // A photo saved earlier for this line (editing).
  useEffect(() => {
    if (!target.itemId || target.rx?.prescription !== "photo") return;
    getPhoto(target.itemId).then((f) => { if (f) setPhoto(f); });
  }, [target]);
  useEffect(() => {
    if (!photo || !photo.type.startsWith("image/")) { setPhotoUrl(""); return; }
    const u = URL.createObjectURL(photo);
    setPhotoUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [photo]);

  // Moves on after a choice (receta, color, grosor): back to the summary when the change came from there.
  const next = (from: View) => {
    if (fromSummary) { setView("resumen"); setFromSummary(false); return; }
    const i = steps.indexOf(STEP_OF[from]);
    setView((steps[i + 1] ?? "resumen") as View);
  };

  const pickLens = (id: string) => {
    setLens(id);
    if (id === "sinreceta") {
      setMode("");
      setThick("estandar");
      setView(fromSummary ? "resumen" : "color");
      setFromSummary(false);
      return;
    }
    if (!fromSummary) return setView("receta");
    // From the summary: ask for what the new use is missing (a receta, or the adición), then back there.
    if (!mode) return setView("receta");
    if (mode === "typed" && rxErrors(rx, LENSES_WITH_ADD.includes(id)).length) return setView("rx-typed");
    setView("resumen");
    setFromSummary(false);
  };
  const pickMethod = (m: RxMode) => {
    setRxErr([]);
    if (m === "typed") return setView("rx-typed");
    if (m === "photo") return setView("rx-photo");
    setMode(m);
    next("receta");
  };
  const saveTyped = () => {
    const errs = rxErrors(rx, needAdd);
    setRxErr(errs);
    if (errs.length) { body.current?.querySelector(".rxf-errors")?.scrollIntoView({ block: "nearest" }); return; }
    setMode("typed");
    next("receta");
  };
  const savePhotoStep = () => {
    if (!photo) { setPhotoErr("Escoja la foto de su receta, o vuelva y escoja enviarla después por WhatsApp."); return; }
    setMode("photo");
    next("receta");
  };
  const back = () => {
    if (view === "rx-typed" || view === "rx-photo") return setView("receta");
    if (fromSummary) { setFromSummary(false); return setView("resumen"); }
    const i = steps.indexOf(STEP_OF[view]);
    if (i > 0) setView(steps[i - 1] as View);
  };
  const edit = (v: View) => { setFromSummary(true); setView(v); };

  const pairRx = (): PairRx => {
    if (noRx) return { prescription: "none", rx: null, for: target.rx?.for ?? "" };
    const m = (mode || "whatsapp") as RxMode;
    return { prescription: m, rx: m === "typed" ? readRx(rx, needAdd) : null, for: target.rx?.for ?? "" };
  };
  const finish = async () => {
    const extras = lensExtras(tint, noRx ? "estandar" : thickNow, [...kept, ...coatsNow]);
    const r = pairRx();
    let id = target.itemId ?? "";
    if (id) updateItem(id, { lens, extras, rx: r });
    else {
      id = addItem({ slug: target.slug, name: target.name, price: target.price, color: target.color, colors: target.colors, lens, extras, rx: r });
      track("AddToCart", { content_ids: [target.slug], content_name: `${target.name} · ${target.color} · ${lens}`, content_type: "product", value: target.price, currency: "USD" });
      capture("added_to_cart", { slug: target.slug, frame: target.name, color: target.color, price: target.price, lens_type: lens, rx_method: r.prescription, extras });
    }
    added.current = true;
    if (r.prescription === "photo" && photo) await savePhoto(id, photo);
    prunePhotos(getItems().map((i) => i.id)).catch(() => {});
    onClose();
  };

  const rxSummary = () => (mode ? describeRx({ lens, rx: pairRx() }) : "Falta escoger");
  const rows: { v: View; k: string; val: string }[] = [
    { v: "uso", k: "Uso", val: lens === "nose" ? "No estoy seguro" : lensLabel(lens) },
    ...(noRx ? [] : [{ v: "receta" as View, k: "Receta", val: rxSummary() }]),
    { v: "color", k: "Color del lente", val: tintLabel(tint) },
    ...(noRx ? [] : [{ v: "grosor" as View, k: "Grosor", val: thickLabel(thickNow) }]),
    ...(coatsNow.length ? [{ v: "grosor" as View, k: "Tratamientos", val: coatsNow.map(extraLabel).join(", ") }] : []),
  ];

  return (
    <div className="lx" role="dialog" aria-modal="true" aria-labelledby="lx-title" data-closing={closing || undefined}>
      <div className="lx-scrim" onClick={close} />
      <div className="lx-panel">
        <div className="lx-top">
          {view !== "uso" ? (
            <button type="button" className="lx-back" onClick={back}><ChevronIcon dir="left" size={18} /> Atrás</button>
          ) : <span />}
          <p className="lx-count">Paso {stepN} de {steps.length}</p>
          <button type="button" className="icon-btn" aria-label="Cerrar" onClick={close}><CloseIcon /></button>
        </div>
        <div className="lx-bar" aria-hidden="true"><span style={{ width: `${(stepN / steps.length) * 100}%` }} /></div>

        <div className="lx-body" ref={body}>
          <div className="lx-frame">
            {thumb && <img src={thumb} alt="" width={120} height={60} />}
            <p><strong>Lentes {target.name}</strong><span>{target.color}</span><span>{money(target.price)} sin graduación</span></p>
          </div>
          <div className="lx-step" key={view} data-dir={moved.current.dir}>
          <h2 id="lx-title" className="lx-title" ref={title} tabIndex={-1}>{TITLES[view]}</h2>

          {view === "uso" && (
            <div className="lx-opts">
              {LENSES.map((l) => <Option key={l.id} label={l.label} hint={l.hint} on={lens === l.id} onPick={() => pickLens(l.id)} />)}
            </div>
          )}

          {view === "receta" && (
            <div className="lx-opts">
              {RX_METHODS.map((m) => <Option key={m.id} label={m.label} hint={m.hint} on={mode === m.id} onPick={() => pickMethod(m.id)} />)}
              <p className="lx-note">¿No tiene receta? Hágase el examen donde usted confíe y mándenos el recibo: le rebajamos hasta $10.</p>
            </div>
          )}

          {view === "rx-typed" && (
            <>
              <p className="lx-lead">Copie la tabla de su receta. <a className="btn-tertiary" href="/guias/como-leer-su-receta" target="_blank" rel="noopener">¿Cómo leo mi receta?</a></p>
              <RxForm value={rx} onChange={(r) => { setRx(r); if (rxErr.length) setRxErr(rxErrors(r, needAdd)); }} needAdd={needAdd} errors={rxErr} />
            </>
          )}

          {view === "rx-photo" && (
            <div className="lx-photo">
              <label className="lx-file">
                <input type="file" accept="image/*,application/pdf" onChange={(e) => { const f = e.currentTarget.files?.[0] ?? null; setPhoto(f); setPhotoErr(""); }} />
                <span className="btn btn-secondary btn-block">{photo ? "Cambiar la foto" : "Escoger o tomar la foto"}</span>
              </label>
              {photo && (
                <div className="lx-photo-pick ph-no-capture">
                  {photoUrl ? <img src={photoUrl} alt="Foto de la receta que escogió" /> : null}
                  <p className="small"><strong>{photo.name}</strong><span className="muted"> · revise que se lean bien los números</span></p>
                </div>
              )}
              {photoErr && <p className="field-err" role="alert">{photoErr}</p>}
              <p className="lx-note">La foto no se sube a la página: se queda en su teléfono. Al confirmar el pedido se abre WhatsApp y ahí nos la manda, con un botón para compartirla.</p>
            </div>
          )}

          {view === "color" && (
            <div className="lx-opts">
              {TINTS.map((t) => <Option key={t.id} label={t.label} hint={t.hint} on={tint === t.id} onPick={() => { setTint(t.id); next("color"); }} />)}
            </div>
          )}

          {view === "grosor" && (
            <>
              <div className="lx-opts">
                {THICKNESS.map((t) => (
                  <Option key={t.id} label={t.label} hint={t.hint} on={thickNow === t.id} onPick={() => setThick(t.id)}
                    off={thickAllowed(minThick, t.id) ? undefined : "No disponible para su receta"} />
                ))}
              </div>
              {forced && <p className="lx-price">Por su receta le recomendamos lentes más delgados.</p>}
              {mode !== "typed" && <p className="lx-note">Las recetas fuertes pueden necesitar un lente más delgado. Se lo confirmamos por WhatsApp.</p>}
              <div className="lx-opts" role="group" aria-label="Tratamientos opcionales">
                {COAT_OPTS.map((c) => (
                  <label key={c.id} className="lx-check">
                    <input type="checkbox" checked={coats.includes(c.id)} onChange={(e) => toggleCoat(c.id, e.currentTarget.checked)} />
                    <span><strong>{c.label}</strong><small>{c.hint}</small></span>
                  </label>
                ))}
              </div>
            </>
          )}

          {view === "resumen" && (
            <>
              <ul className="lx-sum">
                {rows.map((r) => (
                  <li key={r.k}>
                    <button type="button" className={`lx-row${r.v === "receta" ? " ph-no-capture" : ""}`} onClick={() => edit(r.v)} aria-label={`${r.k}: ${r.val}. Cambiar`}>
                      <span className="lx-row-k">{r.k}</span>
                      <span className="lx-row-v">{r.v === "receta" ? <RxText text={r.val} /> : keepDots(r.val)}</span>
                      <span className="lx-row-edit" aria-hidden="true">Cambiar</span>
                    </button>
                  </li>
                ))}
                {kept.length > 0 && <li className="lx-row lx-row--static"><span className="lx-row-k">Además</span><span className="lx-row-v">{kept.map(extraLabel).join(", ")}</span></li>}
              </ul>
              <p className="lx-price">El precio de arriba es sin graduación. Una persona revisa su receta y le confirma el precio final por WhatsApp antes de cobrar.</p>
            </>
          )}
          </div>
        </div>

        {(view === "rx-typed" || view === "rx-photo" || view === "grosor" || view === "resumen") && (
          <div className="lx-foot">
            {view === "rx-typed" && <button type="button" className="btn btn-primary btn-block btn-lg" onClick={saveTyped}>Guardar receta y seguir</button>}
            {view === "grosor" && <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => next("grosor")}>Seguir</button>}
            {view === "rx-photo" && <button type="button" className="btn btn-primary btn-block btn-lg" onClick={savePhotoStep}>Seguir</button>}
            {view === "resumen" && <button type="button" className="btn btn-primary btn-block btn-lg" onClick={finish} disabled={!lens}>{editing ? "Guardar cambios" : "Agregar al carrito"}</button>}
          </div>
        )}
        {(view === "uso" || view === "receta") && (
          <p className="lx-help"><a {...waProps({ msg: MESSAGES.lensHelp, place: "lens-panel", frame: target.name, color: target.color, slug: target.slug })}>¿Dudas? Escríbanos por WhatsApp</a></p>
        )}
      </div>
    </div>
  );
}
