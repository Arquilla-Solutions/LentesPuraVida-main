// Receta strength -> lens index -> thinnest allowed thickness (EyeBuyDirect's rule). Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { RX, lensIndexFor, thickAllowed } from "../src/lib/store.ts";

const eye = (sph: number, cyl = 0) => ({ sph, cyl, axis: cyl ? 90 : null, add: null });
const both = (sph: number, cyl = 0) => lensIndexFor({ od: eye(sph, cyl), oi: eye(0) });

test("edge values pick the right index and option", () => {
  const cases: [number, number, string, string][] = [
    [2.25, 0, "1.50", "estandar"], [-2.25, 0, "1.50", "estandar"],
    [2.5, 0, "1.59", "estandar"], [-4, 0, "1.59", "estandar"],
    [-4.25, 0, "1.60", "delgado"], [6.75, 0, "1.60", "delgado"],
    [-7, 0, "1.67", "delgado"], [-9, 0, "1.67", "delgado"],
    [-9.25, 0, "1.74", "ultradelgado"], [12, 0, "1.74", "ultradelgado"],
    [0, -4.25, "1.74", "ultradelgado"], [0, 4.25, "1.74", "ultradelgado"], [0, -4, "1.59", "estandar"],
  ];
  for (const [sph, cyl, index, min] of cases) {
    const r = both(sph, cyl);
    assert.equal(r.index, index, `SPH ${sph} CYL ${cyl}`);
    assert.equal(r.min, min, `SPH ${sph} CYL ${cyl}`);
  }
});
test("strength is the larger of |SPH| and |SPH+CYL| over both eyes", () => {
  assert.equal(lensIndexFor({ od: eye(-3, -1.5), oi: eye(-1) }).strength, 4.5); // |-3 + -1.5| = 4.5
  assert.equal(lensIndexFor({ od: eye(-3, -1.5), oi: eye(-1) }).index, "1.60");
  assert.equal(lensIndexFor({ od: eye(2, -3), oi: eye(1) }).strength, 2); // |2 + -3| = 1 < |2|
  assert.equal(lensIndexFor({ od: eye(-1), oi: eye(-6.5) }).index, "1.60"); // the stronger eye counts
});
test("allowed options: the thinnest required and anything thinner", () => {
  assert.deepEqual(["estandar", "delgado", "ultradelgado"].map((t) => thickAllowed("delgado", t)), [false, true, true]);
  assert.deepEqual(["estandar", "delgado", "ultradelgado"].map((t) => thickAllowed("ultradelgado", t)), [false, false, true]);
  assert.deepEqual(["estandar", "delgado", "ultradelgado"].map((t) => thickAllowed("estandar", t)), [true, true, true]);
});
test("form ranges match EyeBuyDirect's wizard", () => {
  assert.equal(RX.sph[0], 12); assert.equal(RX.sph.at(-1), -16); assert.ok(RX.sph.includes(0));
  assert.equal(RX.cyl[0], 6); assert.equal(RX.cyl.at(-1), -6);
  assert.equal(RX.axis[0], 0); assert.equal(RX.axis.at(-1), 180);
  assert.equal(RX.add[0], 0.75); assert.equal(RX.add.at(-1), 8);
  assert.equal(RX.pd[0], 46); assert.equal(RX.pd.at(-1), 80);
  assert.equal(RX.pdHalf[0], 23); assert.equal(RX.pdHalf.at(-1), 40);
  for (const list of [RX.sph, RX.cyl, RX.add]) assert.ok(list.every((v, i) => i === 0 || Math.abs(Math.abs(v - list[i - 1]) - 0.25) < 1e-9));
});
