// Upsell rules with no DOM and no imports, so the tests can load them (tests/upsell.test.ts).
// The cart (lib/cart.ts) and the checkout use them. Nothing here carries a price.

/** The pair a "2do par" pick copies: the last one added to the cart. */
export interface BasePair { name: string; extras: string[] }

export interface SecondPairPick {
  id: "casa" | "carro" | "familia";
  title: string;
  line: string;
  /** Extras for the copied pair. Absent = no copy, the pick links to the catalog. */
  extras?: string[];
  href?: string;
}

/** Polarizados in, fotocromáticos out (a lens is one or the other, like the lens builder). */
export const withPolarized = (extras: readonly string[]) =>
  [...extras.filter((e) => e !== "polarizados" && e !== "fotocromaticos"), "polarizados"];

/** "¿Otro par para la casa, el carro o la familia?": the same lentes again, the same lentes as
 *  sunglasses with the receta, or another model. "Carro" drops out when the pair is already polarizado. */
export function secondPairPicks(base: BasePair): SecondPairPick[] {
  const picks: SecondPairPick[] = [
    { id: "casa", title: "Para la casa", line: `Otro par igual de los ${base.name}`, extras: [...base.extras] },
  ];
  if (!base.extras.includes("polarizados")) {
    picks.push({ id: "carro", title: "Para el carro", line: `Los ${base.name} polarizados, de sol con su graduación`, extras: withPolarized(base.extras) });
  }
  picks.push({ id: "familia", title: "Para la familia", line: "Escoja otro modelo. Cada par puede llevar su propia receta.", href: "/lentes" });
  return picks;
}

/** The promo note under the nudge. Empty while the promo flag is off. */
export const promoNote = (on: boolean, text: string) =>
  on ? `${text}. Se lo aplicamos en la cotización por WhatsApp.` : "";

/** The promo line for the WhatsApp order. Only with the flag on and 2 or more pairs. */
export const promoLine = (on: boolean, text: string, pairs: number) =>
  on && pairs >= 2 ? `Promo: ${text}. ¿Me la aplican en la cotización?` : "";

/** Adds one extra to every pair, once (the checkout's "antirreflejo a todos sus pares"). */
export function withExtraForAll<T extends { extras: string[] }>(items: readonly T[], extra: string): T[] {
  return items.map((i) => (i.extras.includes(extra) ? i : { ...i, extras: [...i.extras, extra] }));
}
