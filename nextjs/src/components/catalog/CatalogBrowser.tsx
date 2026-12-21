"use client";
// Catalog filters, Warby style: a utility bar (show/hide filters + model count on the left, sort on the right), a
// collapsible left sidebar (page heading on top, then accordion groups split by hairlines) and the grid. Phones get
// a "Filtros" button that opens the same groups in a drawer. Shape, color, material and price filter (OR inside a
// group, AND across groups); ?destacados=1 shows the favorites; ?lente= never hides models (every model takes
// every lens type), it shows a note saying so. URL state: ?forma=&color=&material=&precio=&orden=&destacados=&lente=.
// Cards are rendered on the server and passed in, so the browser only gets the slim filter data.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { FilterFrame } from "@/lib/catalog";
import { capture } from "@/lib/posthog";
import { usePresence } from "@/lib/use-presence";
import { CloseIcon } from "../Icons";

type Group = "forma" | "color" | "material" | "precio";
const GROUPS: Group[] = ["forma", "color", "material", "precio"];
const LEGEND: Record<Group, string> = { forma: "Forma", color: "Color", material: "Material", precio: "Precio" };
type Panel = "categoria" | Group | "lente";
type State = Record<Group, string[]> & { orden: string; destacados: boolean; lente: string };
export interface Option { id: string; label: string; sw?: string }
export interface CatLink { id: string; label: string; path: string }

const SORTS = [
  { id: "destacados", label: "Destacados" },
  { id: "precio-asc", label: "Menor precio" },
  { id: "precio-desc", label: "Mayor precio" },
  { id: "nombre", label: "Nombre A a Z" },
];
/** Lens types: a note above the grid, never a filter (all models take every lens type). */
const LENSES: { id: string; label: string; note: string }[] = [
  { id: "vision-sencilla", label: "Visión sencilla", note: "Visión sencilla: todos estos modelos se pueden pedir con lentes de visión sencilla." },
  { id: "progresivos", label: "Progresivos", note: "Progresivos: todos estos modelos aceptan lentes progresivos." },
  { id: "lectura", label: "Lectura", note: "Lectura: todos estos modelos se pueden pedir con lentes de lectura." },
  { id: "luz-azul", label: "Filtro luz azul", note: "Filtro de luz azul: todos estos modelos se pueden pedir con filtro de luz azul." },
  { id: "fotocromaticos", label: "Fotocromáticos", note: "Fotocromáticos: todos estos modelos se pueden pedir con lentes que se oscurecen al sol." },
  { id: "sol", label: "Lentes de sol", note: "Lentes de sol graduados: todos estos modelos se pueden pedir con lente polarizado o de sol." },
];
const EMPTY: State = { forma: [], color: [], material: [], precio: [], orden: "destacados", destacados: false, lente: "" };
const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const valueOf = (f: FilterFrame, g: Group): string[] =>
  g === "forma" ? [slug(f.shape)] : g === "material" ? [slug(f.material)] : g === "precio" ? [String(f.price)] : f.families;

function readUrl(groups: Record<Group, Option[]>): State {
  const q = new URLSearchParams(location.search);
  const pick = (g: Group) => (q.get(g) ?? "").split(",").filter((v) => groups[g].some((o) => o.id === v));
  const orden = q.get("orden") ?? "";
  const lente = q.get("lente") ?? "";
  return {
    forma: pick("forma"), color: pick("color"), material: pick("material"), precio: pick("precio"),
    orden: SORTS.some((s) => s.id === orden) ? orden : "destacados",
    destacados: q.get("destacados") === "1",
    lente: LENSES.some((l) => l.id === lente) ? lente : "",
  };
}

/** Re-reads the URL when a link (menu, sidebar) changes only the query on the same page. Renders nothing. */
function UrlWatch({ onChange }: { onChange: () => void }) {
  const key = useSearchParams()?.toString();
  useEffect(() => { onChange(); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

const Chevron = () => (
  <svg className="flt-chev" width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const SlidersIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
);

export function CatalogBrowser({ frames, cards, groups, head, cats, current }: {
  frames: FilterFrame[]; cards: Record<string, ReactNode>; groups: Record<Group, Option[]>; head: ReactNode; cats: CatLink[]; current: string;
}) {
  const [st, setSt] = useState<State>(EMPTY);
  const [hidden, setHidden] = useState(false);
  const [panels, setPanels] = useState<Set<Panel>>(new Set(["categoria"]));
  const [sheet, setSheet] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const sheetFx = usePresence(sheet);

  const sync = () => {
    const s = readUrl(groups);
    setSt(s);
    // Groups with an active value open on their own (Categoría is open by default).
    setPanels((p) => new Set([...p, ...GROUPS.filter((g) => s[g].length), ...(s.lente ? ["lente" as const] : [])]));
  };
  useEffect(() => {
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [groups]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!sheet) return;
    sheetRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [sheet]);

  const query = (next: State) => {
    const u = new URLSearchParams();
    if (next.lente) u.set("lente", next.lente);
    if (next.destacados) u.set("destacados", "1");
    for (const g of GROUPS) if (next[g].length) u.set(g, next[g].join(","));
    if (next.orden !== "destacados") u.set("orden", next.orden);
    const s = u.toString();
    return s ? `?${s}` : "";
  };
  const update = (next: State) => {
    setSt(next);
    history.replaceState(history.state, "", location.pathname + query(next));
  };
  const toggle = (g: Group, id: string) => {
    const on = !st[g].includes(id);
    capture("catalog_filter_used", { group: g, value: id, on, page: current });
    update({ ...st, [g]: on ? [...st[g], id] : st[g].filter((x) => x !== id) });
  };
  const pickLens = (id: string) => {
    capture("catalog_filter_used", { group: "lente", value: id, on: !!id, page: current });
    update({ ...st, lente: id });
  };
  const togglePanel = (p: Panel, open: boolean) => setPanels((s) => { const n = new Set(s); if (open) n.add(p); else n.delete(p); return n; });

  const matches = (f: FilterFrame, skip?: Group | "destacados") =>
    (skip === "destacados" || !st.destacados || f.featured) &&
    GROUPS.every((g) => g === skip || !st[g].length || valueOf(f, g).some((v) => st[g].includes(v)));

  const shown = useMemo(() => {
    const list = frames.filter((f) => matches(f));
    const by = st.orden;
    return list.sort((a, b) =>
      by === "precio-asc" ? a.price - b.price || a.order - b.order
        : by === "precio-desc" ? b.price - a.price || a.order - b.order
          : by === "nombre" ? a.name.localeCompare(b.name, "es")
            : Number(b.featured) - Number(a.featured) || a.order - b.order);
  }, [frames, st]); // eslint-disable-line react-hooks/exhaustive-deps

  // Count per option = frames that would show if that option were added (the other groups as they are).
  const count = (g: Group, id: string) => frames.filter((f) => matches(f, g) && valueOf(f, g).includes(id)).length;
  const active = GROUPS.reduce((n, g) => n + st[g].length, 0) + Number(st.destacados) + Number(!!st.lente);
  const lens = LENSES.find((l) => l.id === st.lente);
  const clear = () => update({ ...EMPTY, orden: st.orden });
  // Category links keep the other filters (not the favorites toggle, which has its own row).
  const catHref = (path: string) => path + query({ ...st, destacados: false });

  const group = (p: Panel, title: string, body: ReactNode) => (
    <details className="flt-group" open={panels.has(p)} onToggle={(e) => togglePanel(p, e.currentTarget.open)}>
      <summary className="flt-sum">{title}<Chevron /></summary>
      <div className="flt-opts">{body}</div>
    </details>
  );

  const filters = (
    <div className="flt">
      {group("categoria", "Categoría", (
        <>
          {cats.map((c) => (
            <Link key={c.id} href={catHref(c.path)} className={`flt-link${c.path === current && !st.destacados ? " is-on" : ""}`}
              aria-current={c.path === current ? "page" : undefined} onClick={() => setSheet(false)}>{c.label}</Link>
          ))}
          <button type="button" className={`flt-link${st.destacados ? " is-on" : ""}`} aria-pressed={st.destacados} onClick={() => { capture("catalog_filter_used", { group: "destacados", value: "favoritos", on: !st.destacados, page: current }); update({ ...st, destacados: !st.destacados }); }}>Favoritos</button>
        </>
      ))}
      {GROUPS.filter((g) => groups[g].length).map((g) => (
        <div key={g}>
          {group(g, LEGEND[g], groups[g].map((o) => {
            const n = count(g, o.id);
            const on = st[g].includes(o.id);
            return (
              <label key={o.id} className={`flt-opt${on ? " is-on" : ""}${!n && !on ? " is-empty" : ""}`}>
                <input type="checkbox" checked={on} disabled={!n && !on} onChange={() => toggle(g, o.id)} />
                {o.sw && <span className="swatch" style={{ background: o.sw }} aria-hidden="true" />}
                <span>{o.label}</span>
                <span className="flt-n num">{n}</span>
              </label>
            );
          }))}
        </div>
      ))}
      {group("lente", "Tipo de lente", LENSES.map((l) => (
        <label key={l.id} className={`flt-opt${st.lente === l.id ? " is-on" : ""}`}>
          <input type="radio" checked={st.lente === l.id} onChange={() => pickLens(l.id)}
            onClick={() => { if (st.lente === l.id) pickLens(""); }} />
          <span>{l.label}</span>
        </label>
      )))}
      {active > 0 && <button type="button" className="btn-tertiary flt-clear" onClick={clear}>Quitar filtros</button>}
    </div>
  );

  const n = shown.length;
  return (
    <div className={`cat${hidden ? " is-collapsed" : ""}`}>
      <Suspense fallback={null}><UrlWatch onChange={sync} /></Suspense>
      <aside className="cat-side" aria-label="Filtros">
        {head}
        <div className="cat-side-flt">{filters}</div>
      </aside>
      <div className="cat-main">
        <div className="cat-bar">
          <button type="button" className="cat-toggle" aria-expanded={!hidden} onClick={() => setHidden(!hidden)}>
            <SlidersIcon /> {hidden ? "Mostrar filtros" : "Ocultar filtros"}
          </button>
          <button type="button" className="cat-toggle cat-filter-btn" aria-haspopup="dialog" onClick={() => setSheet(true)}>
            <SlidersIcon /> Filtros{active ? ` (${active})` : ""}
          </button>
          <p className="cat-count" aria-live="polite"><span className="num">{n}</span> {n === 1 ? "modelo" : "modelos"}</p>
          <label className="cat-sort">
            <span className="cat-sort-label">Ordenar</span>
            <select value={st.orden} onChange={(e) => { const orden = e.currentTarget.value; capture("catalog_sort_changed", { sort: orden, page: current }); update({ ...st, orden }); }}>
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
        {lens && (
          <div className="cat-note" role="status">
            <p>{lens.note} <Link href="/lentes-y-tratamientos" className="cat-note-link">Ver tipos de lentes</Link></p>
            <button type="button" className="cat-note-x" aria-label="Quitar tipo de lente" onClick={() => update({ ...st, lente: "" })}><CloseIcon size={18} /></button>
          </div>
        )}
        <h2 className="sr-only">Modelos</h2>
        {n ? (
          <div className="card-grid card-grid--cat">{shown.map((f) => <div key={f.slug}>{cards[f.slug]}</div>)}</div>
        ) : (
          <div className="cat-empty">
            <p className="h3">Ningún modelo con esos filtros</p>
            <button type="button" className="btn btn-secondary" onClick={clear}>Quitar filtros</button>
          </div>
        )}
      </div>
      {sheetFx.mounted && (
        <div className="sheet sheet--side" role="dialog" aria-modal="true" aria-labelledby="sheet-title" data-closing={sheetFx.closing || undefined}>
          <div className="menu-scrim" onClick={() => setSheet(false)} />
          <div className="sheet-panel" ref={sheetRef} tabIndex={-1}>
            <div className="drawer-head">
              <h2 id="sheet-title" className="drawer-title">Filtros</h2>
              <button type="button" className="icon-btn" aria-label="Cerrar filtros" onClick={() => setSheet(false)}><CloseIcon /></button>
            </div>
            <div className="sheet-body">{filters}</div>
            <div className="sheet-foot">
              <button type="button" className="btn btn-primary btn-block" onClick={() => setSheet(false)}>Ver {n} {n === 1 ? "modelo" : "modelos"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
