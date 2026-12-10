// The cart, in the browser (localStorage, same key and shape as ../src/lib/cart.ts, so a cart carries over).
// Only frame prices are added up. Lenses and extras are quoted by WhatsApp from the receta, so the cart
// never shows a lens price or a grand total. No DOM here: React components render it (useCart()).
// The second-pair promo of the Astro cart is not ported: the offer is OFF (src/lib/offer.ts, unused).
import { useSyncExternalStore } from "react";
import { EXTRAS, extraLabel, lensLabel, signed } from "./store";

export interface CartColor { n: string; t: string; b: string } // name, thumbnail url, swatch css
export interface CartItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  color: string;
  colors: CartColor[];
  lens: string;
  extras: string[];
  qty: number;
}

export const KEY = "lpv_cart_v1";
export const MAX_QTY = 5;
export const CHANGE = "lpv:cart";
export const DRAWER = "lpv:drawer";

const safeParse = <T,>(raw: string | null, fallback: T): T => {
  try { return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
};

export function getItems(): CartItem[] {
  if (typeof localStorage === "undefined") return [];
  const list = safeParse<CartItem[]>(localStorage.getItem(KEY), []);
  return Array.isArray(list) ? list.filter((i) => i && i.slug && i.name && typeof i.price === "number") : [];
}

function save(items: CartItem[], detail: Record<string, unknown> = {}) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  window.dispatchEvent(new CustomEvent(CHANGE, { detail }));
}

type Config = Pick<CartItem, "slug" | "color" | "lens" | "extras">;
const sameConfig = (a: Config, b: Config) =>
  a.slug === b.slug && a.color === b.color && a.lens === b.lens && [...a.extras].sort().join() === [...b.extras].sort().join();

const uid = () => Math.random().toString(36).slice(2, 9);

export function addItem(item: Omit<CartItem, "id" | "qty">): string {
  const items = getItems();
  const hit = items.find((i) => sameConfig(i, item));
  if (hit) hit.qty = Math.min(MAX_QTY, hit.qty + 1);
  const id = hit ? hit.id : uid();
  if (!hit) items.push({ ...item, id, qty: 1 });
  save(items, { added: id });
  return id;
}

export function updateItem(id: string, patch: Partial<CartItem>) {
  let items = getItems();
  const it = items.find((i) => i.id === id);
  if (!it) return;
  Object.assign(it, patch);
  it.qty = Math.max(1, Math.min(MAX_QTY, it.qty));
  // Editing can make two lines identical: fold them into one.
  const twin = items.find((i) => i.id !== id && sameConfig(i, it));
  if (twin) {
    twin.qty = Math.min(MAX_QTY, twin.qty + it.qty);
    items = items.filter((i) => i.id !== id);
  }
  save(items);
}

export const removeItem = (id: string) => save(getItems().filter((i) => i.id !== id), { removed: id });

/** Puts a removed line back where it was (the "Deshacer" after Quitar). */
export function restoreItem(item: CartItem, at: number) {
  const items = getItems().filter((i) => i.id !== item.id);
  items.splice(Math.max(0, Math.min(at, items.length)), 0, item);
  save(items, { restored: item.id });
}

export const clearCart = () => save([]);
export const countItems = (items: CartItem[]) => items.reduce((n, i) => n + i.qty, 0);
export const frameSubtotal = (items: CartItem[]) => items.reduce((n, i) => n + i.price * i.qty, 0);
export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const thumbOf = (i: CartItem) => i.colors.find((c) => c.n === i.color)?.t ?? i.colors[0]?.t ?? "";
export const describeLens = (i: Pick<CartItem, "lens">) =>
  i.lens === "nose" ? "No estoy seguro del tipo de lente" : lensLabel(i.lens) || "Tipo de lente por definir";
export const describeExtras = (i: Pick<CartItem, "extras">) => i.extras.map(extraLabel).filter(Boolean).join(", ");

/** Antirreflejo for every pair (checkout add-on). The saved cart is not changed. */
export const withExtraForAll = (items: CartItem[], extra: string) =>
  items.map((i) => (i.extras.includes(extra) ? i : { ...i, extras: [...i.extras, extra] }));

/** Polarizados in, fotocromáticos out (a lens is one or the other). */
export const withPolarized = (extras: readonly string[]) =>
  [...extras.filter((e) => e !== "polarizados" && e !== "fotocromaticos"), "polarizados"];

/** Keeps extras in the store's order, and fotocromáticos/polarizados exclusive (the last one picked wins). */
export function toggleExtra(extras: string[], id: string, on: boolean): string[] {
  let next = on ? [...extras, id] : extras.filter((e) => e !== id);
  if (on && id === "polarizados") next = next.filter((e) => e !== "fotocromaticos");
  if (on && id === "fotocromaticos") next = next.filter((e) => e !== "polarizados");
  const order = EXTRAS.map((e) => e.id as string);
  return [...new Set(next)].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

// ---------- React binding ----------

let cacheRaw: string | null | undefined;
let cacheItems: CartItem[] = [];
const EMPTY: CartItem[] = [];
function snapshot(): CartItem[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch {}
  if (raw !== cacheRaw) { cacheRaw = raw; cacheItems = getItems(); }
  return cacheItems;
}
function subscribe(cb: () => void) {
  const on = () => cb();
  window.addEventListener(CHANGE, on);
  window.addEventListener("storage", on);
  return () => { window.removeEventListener(CHANGE, on); window.removeEventListener("storage", on); };
}
/** The saved cart, kept in sync across components and tabs. Empty on the server and on the first paint. */
export const useCart = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);

export const openDrawer = () => window.dispatchEvent(new CustomEvent(DRAWER, { detail: { open: true } }));

// ---------- Order code, ad source, WhatsApp message, order payload ----------

const ABC = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export function makeCode(len = 5) {
  const b = new Uint8Array(len);
  crypto.getRandomValues(b);
  return "LPV-" + Array.from(b, (x) => ABC[x % ABC.length]).join("");
}

export const adSource = (): Record<string, string> => {
  try { return safeParse<Record<string, string>>(sessionStorage.getItem("lpv_src"), {}); } catch { return {}; }
};

export interface RxEye { sph: number; cyl: number; axis: number | null; add: number | null }
export interface RxTyped { od: RxEye; oi: RxEye; pd: { single: number } | { right: number; left: number } | null }
export type RxMode = "typed" | "whatsapp" | "none";
export interface PairRx { prescription: RxMode; rx: RxTyped | null; for: string }

export interface Order {
  code: string;
  ts: string;
  name: string;
  whatsapp: string;
  email: string;
  province: string;
  canton: string;
  rx: RxMode;
  rxValues?: RxTyped | null;
  payment: string;
  items: CartItem[];
  /** Pairs with their own receta, by cart item id. Pairs not listed use the order's receta. */
  pairRx?: Record<string, PairRx>;
  source: Record<string, string>;
}

const rxEyeLine = (label: string, e: RxEye) => {
  const parts = [`Esf ${signed(e.sph)}`];
  if (e.cyl !== 0) parts.push(`Cil ${signed(e.cyl)}`, `Eje ${e.axis ?? "?"}`);
  if (e.add != null) parts.push(`Adic ${signed(e.add)}`);
  return `${label}: ${parts.join(" · ")}`;
};

/** The typed prescription as WhatsApp lines. */
export function rxLines(rx: RxTyped): string[] {
  const pd = !rx.pd ? "no la tengo" : "single" in rx.pd ? String(rx.pd.single) : `OD ${rx.pd.right} · OI ${rx.pd.left}`;
  return [rxEyeLine("OD", rx.od), rxEyeLine("OI", rx.oi), `DP: ${pd}`];
}

/** The WhatsApp message for a confirmed order: code, each pair, name, and the ask for the total quote. */
export function orderMessage(o: Order): string {
  const L: string[] = [];
  const first = o.name.trim().split(/\s+/)[0];
  L.push(`Hola, soy ${first}. Quiero hacer este pedido:`);
  L.push(`*Pedido ${o.code}*`);
  L.push("");
  const own = o.pairRx ?? {};
  const onDefault: number[] = [];
  o.items.forEach((i, n) => {
    L.push(`*${n + 1}. Lentes ${i.name}*${i.qty > 1 ? ` (${i.qty} pares)` : ""}`);
    L.push(`Color: ${i.color}`);
    L.push(`Lente: ${describeLens(i)}`);
    if (i.extras.length) L.push(`Extras: ${describeExtras(i)}`);
    L.push(`Sin graduación: ${money(i.price)}${i.qty > 1 ? " c/u" : ""}`);
    const p = own[i.id];
    if (p) {
      const head = `Receta de este par${p.for ? ` (${p.for})` : ""}`;
      if (p.prescription === "typed" && p.rx) L.push(`${head}:`, ...rxLines(p.rx));
      else L.push(`${head}: ${p.prescription === "none" ? "no tiene, ¿me ayudan?" : "se la envío por WhatsApp"}`);
    } else onDefault.push(n + 1);
    L.push("");
  });
  const forPairs = onDefault.length < o.items.length && onDefault.length
    ? ` (${onDefault.length === 1 ? "par" : "pares"} ${onDefault.join(onDefault.length === 2 ? " y " : ", ")})` : "";
  L.push(`*Subtotal sin graduación: ${money(frameSubtotal(o.items))}*`);
  L.push("¿Me cotizan el total con los lentes graduados, los extras y el envío?");
  L.push("");
  L.push(`Nombre: ${o.name.trim()}`);
  L.push(`Envío a: ${o.canton}, ${o.province}`);
  if (!onDefault.length) {
    // Every pair has its own receta, already written above.
  } else if (o.rx === "typed" && o.rxValues) {
    L.push(`*Mi receta${forPairs}:*`, ...rxLines(o.rxValues));
  } else {
    L.push(`Receta${forPairs}: ${o.rx === "none" ? "no tengo, ¿me ayudan?" : "se la mando por aquí"}`);
  }
  L.push(`Pago: ${o.payment}`);
  const src = [o.source.utm_source, o.source.utm_campaign, o.source.utm_content].filter(Boolean).join(" · ");
  if (src) L.push(`Origen: ${src}`);
  return L.join("\n");
}

/** The /api/order body (same contract as the Astro checkout, plus the optional email). */
export function orderLead(o: Order) {
  return {
    type: "order",
    ref: o.code,
    ts: o.ts,
    name: o.name.trim(),
    whatsapp: o.whatsapp,
    ...(o.email ? { email: o.email } : {}),
    province: o.province,
    canton: o.canton,
    prescription: o.rx,
    rx: o.rx === "typed" && o.rxValues ? o.rxValues : null,
    payment: o.payment,
    frame_subtotal: frameSubtotal(o.items),
    items: o.items.map((i) => {
      const p = o.pairRx?.[i.id];
      return {
        frame: i.name, slug: i.slug, color: i.color, lens: i.lens, extras: i.extras, qty: i.qty, frame_price: i.price,
        ...(p ? { rx_override: { prescription: p.prescription, rx: p.prescription === "typed" ? p.rx : null, ...(p.for ? { for: p.for } : {}) } } : {}),
      };
    }),
    page: location.pathname,
    ...o.source,
  };
}

export const LAST_ORDER = "lpv_last_order";

const noop = () => () => {};
/** False on the server and during hydration, true after: avoids flashing "empty cart" before the saved cart loads. */
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false);
