// The cart, in the browser (localStorage, same key as ../src/lib/cart.ts, so an old cart carries over).
// Only frame prices are added up. Lenses are quoted by WhatsApp from the receta, so the cart never shows a
// lens price or a grand total. Each pair carries its lens choices (use, color, thickness in `extras`) and its
// own receta (`rx`), set in the lens panel. No DOM here: React components render it (useCart()).
// The second-pair promo of the Astro cart is not ported: the offer is OFF (src/lib/offer.ts, unused).
import { useSyncExternalStore } from "react";
import { lensIndexFor, lensSummary, rxLines, rxModeText, signed, thickAllowed, thickOf, tintOf, lensExtras, type RxMode, type RxTyped } from "./store";
export type { RxMode, RxTyped } from "./store";

export interface CartColor { n: string; t: string; b: string } // name, thumbnail url, swatch css
/** A pair's receta. `for` stays for older carts (the old checkout asked "¿Para quién?"). */
export interface PairRx { prescription: RxMode; rx: RxTyped | null; for: string }
export interface CartItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  color: string;
  colors: CartColor[];
  lens: string;
  extras: string[];
  rx: PairRx;
  qty: number;
}

export const KEY = "lpv_cart_v1";
export const MAX_QTY = 5;
export const CHANGE = "lpv:cart";
export const DRAWER = "lpv:drawer";

const safeParse = <T,>(raw: string | null, fallback: T): T => {
  try { return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
};

const MODES: readonly string[] = ["typed", "photo", "whatsapp", "none"];
/** Lines saved before the lens panel have no receta and may carry polarizados / alto índice: map them in place. */
function migrate(i: CartItem): CartItem {
  const extras = Array.isArray(i.extras) ? i.extras.filter((e) => typeof e === "string") : [];
  const r = i.rx as Partial<PairRx> | undefined;
  const ok = r && typeof r === "object" && MODES.includes(r.prescription as string);
  const rx: PairRx = i.lens === "sinreceta"
    ? { prescription: "none", rx: null, for: "" }
    : ok ? { prescription: r!.prescription as RxMode, rx: r!.prescription === "typed" ? r!.rx ?? null : null, for: typeof r!.for === "string" ? r!.for : "" }
    : { prescription: "whatsapp", rx: null, for: "" };
  if (rx.prescription === "typed" && !rx.rx) rx.prescription = "whatsapp";
  // A strong typed receta needs at least its lens index's thickness (the server checks the same rule).
  const min = rx.prescription === "typed" && rx.rx ? lensIndexFor(rx.rx).min : "estandar";
  const thick = thickAllowed(min, thickOf(extras)) ? thickOf(extras) : min;
  return { ...i, extras: lensExtras(tintOf(extras), thick, extras), rx, qty: Math.max(1, Math.min(MAX_QTY, Number(i.qty) || 1)) };
}

export function getItems(): CartItem[] {
  if (typeof localStorage === "undefined") return [];
  const list = safeParse<CartItem[]>(localStorage.getItem(KEY), []);
  return Array.isArray(list) ? list.filter((i) => i && i.slug && i.name && typeof i.price === "number").map(migrate) : [];
}

function save(items: CartItem[], detail: Record<string, unknown> = {}) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  window.dispatchEvent(new CustomEvent(CHANGE, { detail }));
}

type Config = Pick<CartItem, "slug" | "color" | "lens" | "extras" | "rx">;
const sameConfig = (a: Config, b: Config) =>
  a.slug === b.slug && a.color === b.color && a.lens === b.lens && [...a.extras].sort().join() === [...b.extras].sort().join() &&
  JSON.stringify(a.rx) === JSON.stringify(b.rx);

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
export const thumbOf = (i: Pick<CartItem, "colors" | "color">) => i.colors.find((c) => c.n === i.color)?.t ?? i.colors[0]?.t ?? "";
/** "Visión sencilla · Transparente · Estándar". */
export const describeLens = (i: Pick<CartItem, "lens" | "extras">) => lensSummary(i.lens, i.extras);

const eyeShort = (e: RxTyped["od"]) =>
  `${signed(e.sph)}${e.cyl !== 0 ? ` ${signed(e.cyl)} x${e.axis ?? "?"}` : ""}${e.add != null ? ` Adic ${signed(e.add)}` : ""}`;
/** Short receta line for the cart and checkout: "OD -1.25 · OI -1.00 -0.50 x90 · DP 63" or how it arrives. */
export function describeRx(i: Pick<CartItem, "lens" | "rx">): string {
  const r = i.rx;
  if (i.lens !== "sinreceta" && r?.prescription === "typed" && r.rx) {
    const pd = !r.rx.pd ? "" : "single" in r.rx.pd ? ` · DP ${r.rx.pd.single}` : ` · DP ${r.rx.pd.right}/${r.rx.pd.left}`;
    return `OD ${eyeShort(r.rx.od)} · OI ${eyeShort(r.rx.oi)}${pd}`;
  }
  return rxModeText(r?.prescription ?? "whatsapp", i.lens);
}
/** True when the receta still has to come by WhatsApp (photo or later). */
export const rxByWhatsapp = (i: Pick<CartItem, "lens" | "rx">) => i.lens !== "sinreceta" && (i.rx.prescription === "photo" || i.rx.prescription === "whatsapp");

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

export interface Order {
  code: string;
  ts: string;
  name: string;
  whatsapp: string;
  email: string;
  province: string;
  canton: string;
  district: string;
  address: string;
  payment: string;
  items: CartItem[];
  source: Record<string, string>;
}

/** The WhatsApp message for a confirmed order: code, each pair with its lens choices and receta, name, address. */
export function orderMessage(o: Order): string {
  const L: string[] = [];
  const first = o.name.trim().split(/\s+/)[0];
  L.push(`Hola, soy ${first}. Quiero hacer este pedido:`);
  L.push(`*Pedido ${o.code}*`);
  L.push("");
  o.items.forEach((i, n) => {
    L.push(`*${n + 1}. Lentes ${i.name}*${i.qty > 1 ? ` (${i.qty} pares)` : ""}`);
    L.push(`Color: ${i.color}`);
    L.push(`Lentes: ${describeLens(i)}`);
    L.push(`Sin graduación: ${money(i.price)}${i.qty > 1 ? " c/u" : ""}`);
    if (i.lens !== "sinreceta" && i.rx.prescription === "typed" && i.rx.rx) L.push("Receta:", ...rxLines(i.rx.rx));
    else if (i.rx.prescription === "photo") L.push("Receta: le mando la foto por aquí");
    else if (i.rx.prescription === "whatsapp" && i.lens !== "sinreceta") L.push("Receta: se la mando por aquí");
    else L.push(`Receta: ${rxModeText(i.rx.prescription, i.lens).toLowerCase()}`);
    L.push("");
  });
  L.push(`*Subtotal sin graduación: ${money(frameSubtotal(o.items))}*`);
  L.push("¿Me confirman el precio de los lentes y el total?");
  L.push("");
  L.push(`Nombre: ${o.name.trim()}`);
  L.push(`Envío a: ${[o.address, o.district, o.canton, o.province].filter(Boolean).join(", ")}`);
  L.push(`Pago: ${o.payment}`);
  const src = [o.source.utm_source, o.source.utm_campaign, o.source.utm_content].filter(Boolean).join(" · ");
  if (src) L.push(`Origen: ${src}`);
  return L.join("\n");
}

/** Order-level receta (the database column needs one): by WhatsApp if any pair is, else the first typed one, else none. */
function orderRx(items: CartItem[]): { prescription: "typed" | "whatsapp" | "none"; rx: RxTyped | null } {
  const need = items.filter((i) => i.lens !== "sinreceta");
  if (need.some((i) => i.rx.prescription !== "typed")) return need.every((i) => i.rx.prescription === "none") ? { prescription: "none", rx: null } : { prescription: "whatsapp", rx: null };
  const typed = need.find((i) => i.rx.prescription === "typed" && i.rx.rx);
  return typed ? { prescription: "typed", rx: typed.rx.rx } : { prescription: "none", rx: null };
}

/** The /api/order body. Every pair sends its own receta as rx_override (photo = sent by WhatsApp). */
export function orderLead(o: Order) {
  const main = orderRx(o.items);
  return {
    type: "order",
    ref: o.code,
    ts: o.ts,
    name: o.name.trim(),
    whatsapp: o.whatsapp,
    ...(o.email ? { email: o.email } : {}),
    province: o.province,
    canton: o.canton,
    ...(o.district ? { district: o.district } : {}),
    ...(o.address ? { address_line: o.address } : {}),
    prescription: main.prescription,
    rx: main.rx,
    payment: o.payment,
    frame_subtotal: frameSubtotal(o.items),
    items: o.items.map((i) => {
      const mode: RxMode = i.lens === "sinreceta" ? "none" : i.rx.prescription;
      return {
        frame: i.name, slug: i.slug, color: i.color, lens: i.lens, extras: i.extras, qty: i.qty, frame_price: i.price,
        rx_override: { prescription: mode, rx: mode === "typed" ? i.rx.rx : null, ...(i.rx.for ? { for: i.rx.for } : {}) },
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
