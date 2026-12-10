// Store switches. Each one is off until Sebastian approves it. No imports, so the tests can load it.

/** Free-shipping progress bar in the cart drawer and /carrito (components/ShipBar.astro).
 *  OFF on purpose (2026-12-10). The promo is "envío gratis en pedidos de $300 o más" on the
 *  order total: frames + lenses + extras + shipping, run through the quote formula. Only the frame
 *  price is known in the cart; the lens price comes later by WhatsApp from the receta. So the
 *  bar cannot show a true "le faltan X": counting frame dollars barely moves (7 to 10 frames to
 *  fill) and counting pairs would promise free shipping at a pair count the rules do not back.
 *  The $300 promo itself stays in the copy (header, FAQ, envíos page). Turn this back on only
 *  with a rule the cart can measure. */
export const SHIP_BAR = false;

/** Second-pair discount. OFF: the "¿Otro par...?" nudge shows no discount and no price changes
 *  anywhere. ON (not approved yet, needs Sebastian's OK): the nudge shows SECOND_PAIR_PROMO_TEXT
 *  and the WhatsApp order message asks for it when the order has 2 or more pairs. It is text
 *  only: the cart and the order board never change a price; the discount goes in the WhatsApp quote. */
export const SECOND_PAIR_PROMO = false;
export const SECOND_PAIR_PROMO_TEXT = "2do par 20% menos";
