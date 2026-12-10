// Upsell rules: second-pair picks, the promo flag (text only) and "antirreflejo a todos". Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { promoLine, promoNote, secondPairPicks, withExtraForAll, withPolarized } from "../src/lib/upsell.ts";
import { SECOND_PAIR_PROMO, SECOND_PAIR_PROMO_TEXT, SHIP_BAR } from "../src/lib/config.ts";
import { EXTRAS } from "../src/lib/store.ts";

const EXTRA_IDS = EXTRAS.map((e) => e.id as string);

test("flags ship off until approved", () => {
  assert.equal(SECOND_PAIR_PROMO, false);
  assert.equal(SHIP_BAR, false);
});

test("three picks: same pair, polarizado copy, catalog", () => {
  const picks = secondPairPicks({ name: "November", extras: ["azul"] });
  assert.deepEqual(picks.map((p) => p.id), ["casa", "carro", "familia"]);
  assert.deepEqual(picks[0].extras, ["azul"]);
  assert.deepEqual(picks[1].extras, ["azul", "polarizados"]);
  assert.equal(picks[2].extras, undefined);
  assert.equal(picks[2].href, "/lentes");
  // Every extra a pick adds is one the order validator accepts.
  for (const p of picks) for (const x of p.extras ?? []) assert.ok(EXTRA_IDS.includes(x), x);
  // No prices or discount text in any pick.
  for (const p of picks) assert.doesNotMatch(`${p.title} ${p.line}`, /\$|%|descuento|menos/i);
});

test("carro drops fotocromáticos and disappears when already polarizado", () => {
  assert.deepEqual(withPolarized(["fotocromaticos", "antirreflejo"]), ["antirreflejo", "polarizados"]);
  assert.deepEqual(withPolarized(["polarizados"]), ["polarizados"]);
  const picks = secondPairPicks({ name: "Aurora", extras: ["polarizados"] });
  assert.deepEqual(picks.map((p) => p.id), ["casa", "familia"]);
});

test("promo off: no note, no WhatsApp line, whatever the pair count", () => {
  assert.equal(promoNote(false, SECOND_PAIR_PROMO_TEXT), "");
  for (const n of [1, 2, 5]) assert.equal(promoLine(false, SECOND_PAIR_PROMO_TEXT, n), "");
});

test("promo on: note always, WhatsApp line only from the second pair", () => {
  assert.match(promoNote(true, "2do par 20% menos"), /^2do par 20% menos\. /);
  assert.equal(promoLine(true, "2do par 20% menos", 1), "");
  assert.match(promoLine(true, "2do par 20% menos", 2), /2do par 20% menos/);
});

test("antirreflejo for every pair, never twice, cart items untouched", () => {
  const items = [{ id: "a", extras: [] as string[] }, { id: "b", extras: ["antirreflejo", "azul"] }, { id: "c", extras: ["azul"] }];
  const out = withExtraForAll(items, "antirreflejo");
  assert.deepEqual(out.map((i) => i.extras), [["antirreflejo"], ["antirreflejo", "azul"], ["azul", "antirreflejo"]]);
  assert.deepEqual(items[0].extras, []);
  assert.ok(EXTRA_IDS.includes("antirreflejo"));
});

test("no long dashes in upsell copy", () => {
  const all = [
    ...secondPairPicks({ name: "X", extras: [] }).flatMap((p) => [p.title, p.line]),
    promoNote(true, SECOND_PAIR_PROMO_TEXT), promoLine(true, SECOND_PAIR_PROMO_TEXT, 2),
  ].join(" ");
  assert.doesNotMatch(all, /[–—]/);
});
