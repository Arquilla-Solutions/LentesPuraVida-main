// Lens extras in the cart and summaries: tint, thickness and the optional coatings. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { COATINGS, EXTRAS, coatingsOf, extraLabel, lensExtras, lensSummary, otherExtras, thickOf, tintOf } from "../src/lib/store.ts";

test("the three coatings are extras with their own labels", () => {
  assert.deepEqual([...COATINGS], ["antirreflejo", "antirayones", "uv"]);
  for (const c of COATINGS) assert.ok(EXTRAS.some((e) => e.id === c), `${c} missing from EXTRAS`);
  assert.equal(extraLabel("antirayones"), "Anti-rayones");
  assert.equal(extraLabel("uv"), "Protección UV");
});

test("coatings are neither a color nor a thickness, and survive a tint or thickness change", () => {
  const ex = ["azul", "delgado", "uv", "antirayones"];
  assert.equal(tintOf(ex), "azul");
  assert.equal(thickOf(ex), "delgado");
  assert.deepEqual(otherExtras(ex), ["uv", "antirayones"]);
  assert.deepEqual(coatingsOf(ex), ["antirayones", "uv"]);
  assert.deepEqual(lensExtras("sol", "estandar", ex), ["sol", "uv", "antirayones"]);
});

test("summary lists chosen coatings after color and thickness, no prices", () => {
  const s = lensSummary("sencilla", ["fotocromaticos", "antirreflejo", "antirayones", "uv"]);
  assert.equal(s, "Visión sencilla · Fotocromáticos · Estándar · Antirreflejo · Anti-rayones · Protección UV");
  assert.doesNotMatch(s, /\$|₡/);
  assert.equal(lensSummary("sencilla", []), "Visión sencilla · Transparente · Estándar");
});
