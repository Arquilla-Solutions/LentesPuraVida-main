"use client";
// Catalog filters: shape, material, color family and frame price (OR inside a group, AND across groups), sort,
// counts, and URL state (?forma=&material=&color=&precio=&orden=). Cards are rendered on the server and passed in, so the
// browser only gets the slim filter data. Desktop: filters in a side column. Phone: a bottom sheet.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { FilterFrame } from "@/lib/catalog";
import { usePresence } from "@/lib/use-presence";
import { CloseIcon } from "../Icons";

type Group = "forma" | "material" | "color" | "precio";
const GROUPS: Group[] = ["forma", "material", "color", "precio"];
const LEGEND: Record<Group, string> = { forma: "Forma", material: "Material", color: "Color", precio: "Precio" };
type State = Record<Group, string[]> & { orden: string };
export interface Option { id: string; label: string; sw?: string }

const SORTS = [
  { id: "destacados", label: "Destacados" },
  { id: "precio-asc", label: "Precio: menor a mayor" },
  { id: "precio-desc", label: "Precio: mayor a menor" },
  { id: "nombre", label: "Nombre (A a Z)" },
];
const EMPTY: State = { forma: [], material: [], color: [], precio: [], orden: "destacados" };
const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const valueOf = (f: FilterFrame, g: Group): string[] =>
  g === "forma" ? [slug(f.shape)] : g === "material" ? [slug(f.material)] : g === "precio" ? [String(f.price)] : f.families;

function readUrl(groups: Record<Group, Option[]>): State {
  const q = new URLSearchParams(location.search);
  const pick = (g: Group) => (q.get(g) ?? "").split(",").filter((v) => groups[g].some((o) => o.id === v));
  const orden = q.get("orden") ?? "";
  return { forma: pick("forma"), material: pick("material"), color: pick("color"), precio: pick("precio"), orden: SORTS.some((s) => s.id === orden) ? orden : "destacados" };
}

export function CatalogBrowser({ frames, cards, groups }: { frames: FilterFrame[]; cards: Record<string, ReactNode>; groups: Record<Group, Option[]> }) {
  const [st, setSt] = useState<State>(EMPTY);
  const [sheet, setSheet] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const sheetFx = usePresence(sheet);

  useEffect(() => {
    setSt(readUrl(groups));
    const onPop = () => setSt(readUrl(groups));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [groups]);

  useEffect(() => {
    if (!sheet) return;
    sheetRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  const update = (next: State) => {
    setSt(next);
    const u = new URL(location.href);
    for (const g of GROUPS) next[g].length ? u.searchParams.set(g, next[g].join(",")) : u.searchParams.delete(g);
    next.orden !== "destacados" ? u.searchParams.set("orden", next.orden) : u.searchParams.delete("orden");
    history.replaceState(history.state, "", u.pathname + u.search);
  };
  const toggle = (g: Group, id: string) => update({ ...st, [g]: st[g].includes(id) ? st[g].filter((x) => x !== id) : [...st[g], id] });

  const matches = (f: FilterFrame, skip?: Group) =>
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
  const active = GROUPS.reduce((n, g) => n + st[g].length, 0);

  const filters = (
    <div className="flt">
      {GROUPS.map((g) => (
        <fieldset key={g} className="flt-group">
          <legend className="flt-legend">{LEGEND[g]}</legend>
          <div className="flt-opts">
            {groups[g].map((o) => {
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
            })}
          </div>
        </fieldset>
      ))}
      {active > 0 && <button type="button" className="btn-tertiary" onClick={() => update({ ...EMPTY, orden: st.orden })}>Quitar filtros</button>}
    </div>
  );

  return (
    <div className="cat">
      <aside className="cat-side" aria-label="Filtros">{filters}</aside>
      <div className="cat-main">
        <div className="cat-bar">
          <p className="cat-count" aria-live="polite"><strong className="num">{shown.length}</strong> {shown.length === 1 ? "modelo" : "modelos"}</p>
          <button type="button" className="btn btn-secondary btn-sm cat-filter-btn" aria-haspopup="dialog" onClick={() => setSheet(true)}>
            Filtrar{active ? ` (${active})` : ""}
          </button>
          <label className="cat-sort">
            <span className="sr-only">Ordenar</span>
            <select value={st.orden} onChange={(e) => update({ ...st, orden: e.currentTarget.value })}>
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
        <h2 className="sr-only">Modelos</h2>
        {shown.length ? (
          <div className="card-grid card-grid--cat">{shown.map((f) => <div key={f.slug}>{cards[f.slug]}</div>)}</div>
        ) : (
          <div className="cat-empty">
            <p className="h3">Ningún modelo con esos filtros</p>
            <button type="button" className="btn btn-secondary" onClick={() => update(EMPTY)}>Ver todos</button>
          </div>
        )}
      </div>
      {sheetFx.mounted && (
        <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" data-closing={sheetFx.closing || undefined}>
          <div className="menu-scrim" onClick={() => setSheet(false)} />
          <div className="sheet-panel" ref={sheetRef} tabIndex={-1}>
            <div className="drawer-head">
              <h2 id="sheet-title" className="drawer-title">Filtrar</h2>
              <button type="button" className="icon-btn" aria-label="Cerrar filtros" onClick={() => setSheet(false)}><CloseIcon /></button>
            </div>
            <div className="sheet-body">{filters}</div>
            <div className="sheet-foot">
              <button type="button" className="btn btn-primary btn-block" onClick={() => setSheet(false)}>Ver {shown.length} {shown.length === 1 ? "modelo" : "modelos"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
