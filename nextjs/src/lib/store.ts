// Started as a copy of ../src/lib/store.ts (Astro site). The lens panel (2026-12-15) added lens color, thickness,
// "sin receta" and per-pair receta modes here; the Astro copy does not have them.
// Store options shared by the product page, the cart and the checkout (server and browser).
// Only frame prices are ever shown. Lenses and extras are quoted by WhatsApp from the
// customer's prescription, so none of these carry a price.

// Lens use (step 1 of the lens panel). "nose" and "sinreceta" need no lens decision from the customer.
export const LENSES = [
  { id: "sencilla", label: "Visión sencilla", hint: "Para ver de lejos o de cerca" },
  { id: "lectura", label: "Lectura", hint: "Para leer, el celular y trabajos de cerca" },
  { id: "progresivos", label: "Progresivos", hint: "Lejos y cerca en un solo lente" },
  { id: "sinreceta", label: "Sin receta", hint: "Solo protección o estilo" },
  { id: "nose", label: "No estoy seguro", hint: "Le ayudamos por WhatsApp" },
] as const;

// Lens color and thickness (steps 3 and 4). Stored in the pair's `extras` so the order contract and the
// database stay the same: "transparente" and "estandar" are the defaults and add nothing.
export const TINTS = [
  { id: "transparente", label: "Transparente", hint: "Lentes claros para todos los días" },
  { id: "azul", label: "Filtro de luz azul", hint: "Para muchas horas de pantalla" },
  { id: "fotocromaticos", label: "Fotocromáticos", hint: "Se oscurecen al sol y se aclaran bajo techo" },
  { id: "sol", label: "Sol / tinte", hint: "Lentes de sol, con su graduación si la tiene" },
] as const;
export const THICKNESS = [
  { id: "estandar", label: "Estándar", hint: "Para la mayoría de las recetas" },
  { id: "delgado", label: "Más delgado", hint: "Más liviano y se ve más fino" },
  { id: "ultradelgado", label: "Ultra delgado", hint: "El más delgado, para recetas fuertes" },
] as const;

export const EXTRAS = [
  { id: "azul", label: "Filtro de luz azul", hint: "Para muchas horas de pantalla" },
  { id: "fotocromaticos", label: "Fotocromáticos", hint: "Se oscurecen solos al sol" },
  { id: "sol", label: "Sol / tinte", hint: "Lentes de sol con su graduación" },
  { id: "delgado", label: "Más delgado", hint: "Lente más delgado y liviano" },
  { id: "ultradelgado", label: "Ultra delgado", hint: "El lente más delgado" },
  // Older options: carts and orders made before the lens panel can still carry them.
  { id: "antirreflejo", label: "Antirreflejo", hint: "Menos reflejos de noche y en pantallas" },
  { id: "polarizados", label: "Polarizados", hint: "Lentes de sol con su graduación" },
  { id: "altoindice", label: "Alto índice (más delgados)", hint: "Más livianos, para recetas fuertes" },
] as const;

export type LensId = (typeof LENSES)[number]["id"];
export type ExtraId = (typeof EXTRAS)[number]["id"];

export const lensLabel = (id: string) => LENSES.find((l) => l.id === id)?.label ?? "";
export const extraLabel = (id: string) => EXTRAS.find((e) => e.id === id)?.label ?? "";

const TINT_IDS: readonly string[] = ["azul", "fotocromaticos", "sol", "polarizados"];
const THICK_IDS: readonly string[] = ["delgado", "ultradelgado", "altoindice"];
/** The lens color in a pair's extras ("transparente" when none). Old "polarizados" reads as sol. */
export const tintOf = (extras: readonly string[]) => {
  const t = extras.find((e) => TINT_IDS.includes(e));
  return t === "polarizados" ? "sol" : t ?? "transparente";
};
/** The lens thickness in a pair's extras ("estandar" when none). Old "altoindice" reads as delgado. */
export const thickOf = (extras: readonly string[]) => {
  const t = extras.find((e) => THICK_IDS.includes(e));
  return t === "altoindice" ? "delgado" : t ?? "estandar";
};
export const tintLabel = (id: string) => TINTS.find((t) => t.id === id)?.label ?? "";
export const thickLabel = (id: string) => THICKNESS.find((t) => t.id === id)?.label ?? "";
/** Extras the panel does not manage (antirreflejo on old carts), kept as they are. */
export const otherExtras = (extras: readonly string[]) => extras.filter((e) => !TINT_IDS.includes(e) && !THICK_IDS.includes(e));
/** The extras list for a tint + thickness, keeping any other extras. */
export const lensExtras = (tint: string, thick: string, keep: readonly string[] = []) => [
  ...(tint !== "transparente" ? [tint] : []),
  ...(thick !== "estandar" ? [thick] : []),
  ...otherExtras(keep),
];
/** "Visión sencilla · Fotocromáticos · Más delgado" (plus older extras, if any). */
export function lensSummary(lens: string, extras: readonly string[]): string {
  const parts = [lens === "nose" ? "Uso por definir" : lensLabel(lens) || "Uso por definir"];
  parts.push(tintLabel(tintOf(extras)), thickLabel(thickOf(extras)));
  for (const e of otherExtras(extras)) parts.push(extraLabel(e));
  return parts.filter(Boolean).join(" · ");
}

// Typed prescription: the same fields and ranges EyeBuyDirect asks for.
const steps = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let v = from; v <= to + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
};
export const signed = (v: number) => (v === 0 ? "0.00" : `${v > 0 ? "+" : "-"}${Math.abs(v).toFixed(2)}`);
// EyeBuyDirect's wizard limits (2026-12-15 research). Same lists in the form and in the server validator.
export const RX = {
  sph: steps(-16, 12, 0.25).reverse(), // +12.00 at the top, like the supplier's form
  cyl: steps(-6, 6, 0.25).reverse(),
  axis: steps(0, 180, 1),
  add: steps(0.75, 8, 0.25),
  pd: steps(46, 80, 1),
  pdHalf: steps(23, 40, 0.5), // "Tengo 2 números": one eye each, half of the single range
};
/** Lens types that need the "Adición" value. */
export const LENSES_WITH_ADD = ["progresivos", "lectura"];

/** Lens index EyeBuyDirect forces for a receta, and the thinnest of our options that index allows. */
export type LensIndex = "1.50" | "1.59" | "1.60" | "1.67" | "1.74";
const MIN_THICK: Record<LensIndex, "estandar" | "delgado" | "ultradelgado"> = {
  "1.50": "estandar", "1.59": "estandar", "1.60": "delgado", "1.67": "delgado", "1.74": "ultradelgado",
};
const THICK_ORDER = ["estandar", "delgado", "ultradelgado"];
/**
 * Strength = the larger of |SPH| and |SPH + CYL| over both eyes. Up to 2.25: 1.50; 2.50 to 4.00: 1.59;
 * 4.25 to 6.75: 1.60; 7.00 to 9.00: 1.67; 9.25 and up, or |CYL| over 4.00 in either eye: 1.74.
 */
export function lensIndexFor(rx: Pick<RxTyped, "od" | "oi">): { strength: number; index: LensIndex; min: "estandar" | "delgado" | "ultradelgado" } {
  const eyes = [rx.od, rx.oi];
  const strength = Math.max(...eyes.map((e) => Math.max(Math.abs(e.sph), Math.abs(e.sph + e.cyl))));
  const s = Math.round(strength * 100) / 100;
  const index: LensIndex = s >= 9.25 || eyes.some((e) => Math.abs(e.cyl) > 4) ? "1.74"
    : s >= 7 ? "1.67" : s >= 4.25 ? "1.60" : s >= 2.5 ? "1.59" : "1.50";
  return { strength: s, index, min: MIN_THICK[index] };
}
/** Thickness options a receta allows (everything from the thinnest required up). */
export const thickAllowed = (min: string, id: string) => THICK_ORDER.indexOf(id) >= THICK_ORDER.indexOf(min);

/** How a pair's receta arrives. "photo" = the customer chose to send a photo (it travels by WhatsApp). */
export type RxMode = "typed" | "photo" | "whatsapp" | "none";
export interface RxEye { sph: number; cyl: number; axis: number | null; add: number | null }
export interface RxTyped { od: RxEye; oi: RxEye; pd: { single: number } | { right: number; left: number } | null }

const rxEyeText = (e: RxEye) => {
  const parts = [`Esf ${signed(e.sph)}`];
  if (e.cyl !== 0) parts.push(`Cil ${signed(e.cyl)}`, `Eje ${e.axis ?? "?"}`);
  if (e.add != null) parts.push(`Adic ${signed(e.add)}`);
  return parts.join(" ");
};
/** A typed receta as lines: "OD: Esf -1.25 Cil -0.50 Eje 90", "OI: ...", "DP: 63". */
export function rxLines(rx: RxTyped): string[] {
  const pd = !rx.pd ? "no la tiene" : "single" in rx.pd ? String(rx.pd.single) : `OD ${rx.pd.right} · OI ${rx.pd.left}`;
  return [`OD: ${rxEyeText(rx.od)}`, `OI: ${rxEyeText(rx.oi)}`, `DP: ${pd}`];
}
/** One plain line for how the receta comes, for a lens use. */
export function rxModeText(mode: string, lens: string): string {
  if (lens === "sinreceta") return "No lleva receta";
  if (mode === "typed") return "Escrita en el pedido";
  if (mode === "photo") return "Foto por WhatsApp";
  if (mode === "whatsapp") return "La envía después por WhatsApp";
  return "No tiene receta todavía";
}

export const PAYMENTS = [
  { id: "sinpe", label: "SINPE Móvil" },
  { id: "transferencia", label: "Transferencia bancaria" },
] as const;

// Costa Rica: 7 provinces, 84 cantons (Río Cuarto 2017, Monteverde and Puerto Jiménez 2022).
export const PROVINCES: Record<string, string[]> = {
  "San José": [
    "San José", "Escazú", "Desamparados", "Puriscal", "Tarrazú", "Aserrí", "Mora", "Goicoechea", "Santa Ana",
    "Alajuelita", "Vázquez de Coronado", "Acosta", "Tibás", "Moravia", "Montes de Oca", "Turrubares", "Dota",
    "Curridabat", "Pérez Zeledón", "León Cortés",
  ],
  Alajuela: [
    "Alajuela", "San Ramón", "Grecia", "San Mateo", "Atenas", "Naranjo", "Palmares", "Poás", "Orotina", "San Carlos",
    "Zarcero", "Sarchí", "Upala", "Los Chiles", "Guatuso", "Río Cuarto",
  ],
  Cartago: ["Cartago", "Paraíso", "La Unión", "Jiménez", "Turrialba", "Alvarado", "Oreamuno", "El Guarco"],
  Heredia: [
    "Heredia", "Barva", "Santo Domingo", "Santa Bárbara", "San Rafael", "San Isidro", "Belén", "Flores", "San Pablo",
    "Sarapiquí",
  ],
  Guanacaste: [
    "Liberia", "Nicoya", "Santa Cruz", "Bagaces", "Carrillo", "Cañas", "Abangares", "Tilarán", "Nandayure", "La Cruz",
    "Hojancha",
  ],
  Puntarenas: [
    "Puntarenas", "Esparza", "Buenos Aires", "Montes de Oro", "Osa", "Quepos", "Golfito", "Coto Brus", "Parrita",
    "Corredores", "Garabito", "Monteverde", "Puerto Jiménez",
  ],
  Limón: ["Limón", "Pococí", "Siquirres", "Talamanca", "Matina", "Guácimo"],
};
