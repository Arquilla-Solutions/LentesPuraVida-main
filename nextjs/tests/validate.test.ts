// Copied from ../tests/validate.test.ts; runs against the Next.js port.
// Checkout payload and board edit validation. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { Invalid, normalizePhone, validateOrder, validatePatch } from "../src/lib/server/validate.ts";

const base = () => ({
  type: "order", ref: "LPV-AB2CD", ts: new Date().toISOString(), name: "María José Pérez", whatsapp: "+506 8888 7777",
  province: "San José", canton: "Escazú", district: "San Rafael", address_line: "200 m norte de la iglesia, casa verde", email: "maria@example.com", prescription: "typed",
  rx: { od: { sph: -1.25, cyl: -0.5, axis: 90, add: null }, oi: { sph: -1, cyl: 0, axis: null, add: null }, pd: { single: 63 } },
  payment: "SINPE Móvil", frame_subtotal: 1,
  items: [{ frame: "x", slug: "november", color: "Negro", lens: "sencilla", extras: ["azul"], qty: 2, frame_price: 1 }],
  page: "/checkout", turnstile: "tok", utm_source: "facebook",
});
const rejects = (o: unknown, why?: RegExp) => assert.throws(() => validateOrder(o), (e: any) => e instanceof Invalid && (!why || why.test(e.message)));

test("a good order passes and prices come from the catalog", () => {
  const o = validateOrder(base());
  assert.equal(o.whatsapp, "+50688887777");
  assert.equal(o.items[0].frame, "November");
  assert.notEqual(o.items[0].frame_price, 1);
  assert.equal(o.frame_subtotal, o.items[0].frame_price * 2);
});
test("whatsapp and no-receta modes pass without rx", () => {
  validateOrder({ ...base(), prescription: "whatsapp", rx: null });
  validateOrder({ ...base(), prescription: "none", rx: null });
});
test("every lens panel choice passes, and the older extras too", () => {
  const item = base().items[0];
  for (const tint of [[], ["azul"], ["fotocromaticos"], ["sol"], ["polarizados"]]) for (const thick of [[], ["delgado"], ["ultradelgado"], ["altoindice"]]) {
    const o = validateOrder({ ...base(), items: [{ ...item, extras: [...tint, ...thick, "antirreflejo"] }] });
    assert.deepEqual(o.items[0].extras, [...tint, ...thick, "antirreflejo"]);
  }
  for (const lens of ["sencilla", "lectura", "progresivos", "nose"]) validateOrder({ ...base(), items: [{ ...item, lens }] });
  rejects({ ...base(), items: [{ ...item, extras: ["delgados"] }] }, /extras/);
});
test("optional coatings (antirreflejo, anti-rayones, UV) pass with any color and thickness, alone or together", () => {
  const item = base().items[0];
  for (const coats of [["antirayones"], ["uv"], ["antirreflejo", "antirayones", "uv"]]) {
    const extras = ["fotocromaticos", "delgado", ...coats];
    const o = validateOrder({ ...base(), items: [{ ...item, extras }] });
    assert.deepEqual(o.items[0].extras, extras);
    assert.equal(o.frame_subtotal, validateOrder(base()).frame_subtotal, "coatings never change the frame subtotal");
  }
  // Coatings are not a color or a thickness: three of them never trip the "only one" checks.
  validateOrder({ ...base(), items: [{ ...item, extras: ["sol", "ultradelgado", "antirreflejo", "antirayones", "uv"] }] });
  rejects({ ...base(), items: [{ ...item, extras: ["uv", "uv"] }] }, /extras/);
  rejects({ ...base(), items: [{ ...item, extras: ["anti-rayones"] }] }, /extras/);
});
test("one lens color and one thickness per pair", () => {
  const item = base().items[0];
  rejects({ ...base(), items: [{ ...item, extras: ["azul", "fotocromaticos"] }] }, /extras color/);
  rejects({ ...base(), items: [{ ...item, extras: ["sol", "polarizados"] }] }, /extras color/);
  rejects({ ...base(), items: [{ ...item, extras: ["delgado", "ultradelgado"] }] }, /extras thickness/);
  rejects({ ...base(), items: [{ ...item, extras: ["altoindice", "ultradelgado"] }] }, /extras thickness/);
});
test("unknown fields are refused at every level", () => {
  rejects({ ...base(), admin: true }, /unknown/);
  const b = base(); (b.items[0] as any).price_override = 0; rejects(b, /unknown/);
  const c = base(); (c.rx.od as any).prism = 1; rejects(c, /unknown/);
});
test("bad values are refused", () => {
  rejects({ ...base(), ref: "LPV-0000" }, /ref/);
  rejects({ ...base(), ref: "x'; DROP TABLE orders;--" }, /ref/);
  rejects({ ...base(), whatsapp: "12345" }, /whatsapp/);
  rejects({ ...base(), whatsapp: "+1 23" }, /whatsapp/);
  rejects({ ...base(), province: "Florida" }, /province/);
  rejects({ ...base(), canton: "Liberia" }, /canton/); // Liberia is in Guanacaste, not San José
  rejects({ ...base(), payment: "Tarjeta" }, /payment/);
  rejects({ ...base(), name: "<script>alert(1)</script>" }, /name/);
  rejects({ ...base(), name: "A".repeat(81) }, /name/);
  rejects({ ...base(), type: "quote" }, /type/);
  rejects({ ...base(), items: [] }, /items/);
  rejects({ ...base(), items: Array(11).fill(base().items[0]) }, /items/);
  rejects({ ...base(), items: [{ ...base().items[0], slug: "no-such-frame" }] }, /slug/);
  rejects({ ...base(), items: [{ ...base().items[0], qty: 6 }] }, /qty/);
  rejects({ ...base(), items: [{ ...base().items[0], lens: "laser" }] }, /lens/);
  rejects({ ...base(), items: [{ ...base().items[0], extras: ["azul", "azul"] }] }, /extras/);
  rejects({ ...base(), prescription: "whatsapp" }, /rx only/);
  rejects([], /object/);
  rejects("hola", /object/);
});
test("prescription values must be real form values", () => {
  const b = base();
  b.rx.od.sph = -1.3; rejects(b, /sph/);
  const c = base(); c.rx.od.axis = null as any; rejects(c, /axis/);   // cyl without axis
  const d = base(); d.rx.oi.axis = 90 as any; rejects(d, /axis without cyl/); // eje with no cilindro
  const e = base(); e.rx.pd = { single: 99 } as any; rejects(e, /pd/);
  const f = base(); f.rx.od.add = 1.75 as any; f.rx.oi.add = 1.75 as any; validateOrder(f); // progresivos ADD ok
  const g = base(); g.rx.pd = { right: 31.5, left: 32 } as any; validateOrder(g);
});
test("phone normalizer", () => {
  assert.equal(normalizePhone("88887777"), "+50688887777");
  assert.equal(normalizePhone("506-2222-3333"), "+50622223333");
  assert.throws(() => normalizePhone("0888 7777"));
});
test("board edits: only listed fields, checked", () => {
  assert.deepEqual(validatePatch({ status: "pagado" }), { status: "pagado" });
  assert.deepEqual(validatePatch({ quoted_total: 104.999 }), { quoted_total: 105 });
  assert.deepEqual(validatePatch({ quoted_total: null }), { quoted_total: null });
  assert.throws(() => validatePatch({ status: "robado" }), Invalid);
  assert.throws(() => validatePatch({ id: 5 }), Invalid);
  assert.throws(() => validatePatch({ ref: "LPV-XXXX" }), Invalid);
  assert.throws(() => validatePatch({ quoted_total: -1 }), Invalid);
  assert.throws(() => validatePatch({ province: "Limón" }), Invalid); // canton must come with it
  assert.throws(() => validatePatch({ province: "Limón", canton: "Escazú" }), Invalid);
  assert.throws(() => validatePatch({}), Invalid);
  assert.throws(() => validatePatch({ notes: "x".repeat(4001) }), Invalid);
});

// ---------- Receta per pair (items[n].rx_override) ----------
const reading = { od: { sph: 1.5, cyl: 0, axis: null, add: 2 }, oi: { sph: 1.75, cyl: 0, axis: null, add: 2 }, pd: { single: 62 } };
const withPairs = (...overrides: unknown[]) => {
  const b = base();
  const first = b.items[0];
  return { ...b, items: [first, ...overrides.map((rx_override) => ({ ...first, slug: "apollo", color: "Gris mate", qty: 1, rx_override }))] };
};

test("receta per pair: good overrides pass, missing means the order's receta", () => {
  const o = validateOrder(withPairs(
    { prescription: "typed", rx: reading, for: "  Mamá  " },
    { prescription: "whatsapp", rx: null },
    { prescription: "none" },
  ));
  assert.equal(o.items[0].rx_override, null);
  assert.deepEqual(o.items[1].rx_override, { prescription: "typed", rx: reading, for: "Mamá", lens_index: "1.50" });
  assert.deepEqual(o.items[2].rx_override, { prescription: "whatsapp", rx: null, for: "" });
  assert.deepEqual(o.items[3].rx_override, { prescription: "none", rx: null, for: "" });
  assert.equal(validateOrder(withPairs(null)).items[1].rx_override, null);
});
test("receta per pair: unknown keys refused", () => {
  rejects(withPairs({ prescription: "typed", rx: reading, admin: true }), /unknown field items\[1\]\.rx_override\.admin/);
  rejects(withPairs({ prescription: "typed", rx: { ...reading, prism: 1 } }), /unknown/);
  rejects(withPairs({ prescription: "typed", rx: { ...reading, od: { ...reading.od, base: 2 } } }), /unknown/);
  rejects(withPairs({ prescription: "typed", rx: reading, __proto__: { x: 1 }, constructor: 1 }), /unknown/);
});
test("receta per pair: bad values refused", () => {
  rejects(withPairs("typed"), /rx_override/);
  rejects(withPairs([]), /rx_override/);
  rejects(withPairs({ prescription: "laser" }), /rx_override\.prescription/);
  rejects(withPairs({ prescription: "typed" }), /rx_override\.rx missing/);
  rejects(withPairs({ prescription: "typed", rx: { ...reading, od: { ...reading.od, sph: -1.3 } } }), /rx_override\.rx\.od\.sph/);
  rejects(withPairs({ prescription: "typed", rx: { ...reading, oi: { ...reading.oi, axis: 90 } } }), /axis without cyl/);
  rejects(withPairs({ prescription: "typed", rx: { ...reading, pd: { single: 99 } } }), /pd/);
  rejects(withPairs({ prescription: "typed", rx: reading, for: "<b>Mamá</b>" }), /for characters/);
  rejects(withPairs({ prescription: "typed", rx: reading, for: "Mamá\u0000" }), /for characters/);
  rejects(withPairs({ prescription: "typed", rx: reading, for: 5 }), /for must be text/);
});
test("receta per pair: rx only with typed (whatsapp / none carry no numbers)", () => {
  rejects(withPairs({ prescription: "none", rx: reading }), /rx only with typed/);
  rejects(withPairs({ prescription: "whatsapp", rx: reading }), /rx only with typed/);
});
test("receta per pair: 'para quién' max 40 characters", () => {
  validateOrder(withPairs({ prescription: "none", for: "A".repeat(40) }));
  rejects(withPairs({ prescription: "none", for: "A".repeat(41) }), /for length/);
});
test("receta per pair: the biggest real order still fits in 16 KB", () => {
  const full = { prescription: "typed", rx: { ...reading, od: { sph: -12, cyl: -6, axis: 180, add: 3.5 }, pd: { right: 35.5, left: 35.5 } }, for: "Á".repeat(40) };
  const b = withPairs(...Array(9).fill(full));
  b.items.forEach((i: any) => { i.frame = "x".repeat(60); i.extras = ["azul", "ultradelgado"]; });
  const big = { ...b, name: "María José Pérez Rodríguez de la Cruz", turnstile: "t".repeat(2048), utm_source: "s".repeat(120), utm_medium: "m".repeat(120), utm_campaign: "c".repeat(120), utm_content: "x".repeat(120), utm_term: "t".repeat(120), fbclid: "f".repeat(120), gclid: "g".repeat(120), landing: "/" + "l".repeat(119), page: "/checkout" };
  assert.equal(validateOrder(big).items.length, 10);
  // Size with every color at the validator's 40-character maximum (longer than any real color).
  const widest = { ...big, items: big.items.map((i: any) => ({ ...i, color: "Á".repeat(40) })) };
  const size = new TextEncoder().encode(JSON.stringify(widest)).length;
  assert.ok(size < 16 * 1024, `payload ${size} bytes`);
});

// Security sweep 2026-12-10: an order can only name a color the frame comes in (no free text into the board or emails).
test("color must be one of the frame's colors", () => {
  const item = base().items[0];
  validateOrder({ ...base(), items: [{ ...item, slug: "november", color: "Carey" }] });
  rejects({ ...base(), items: [{ ...item, slug: "november", color: "Verde mate" }] }, /color unknown/);
  rejects({ ...base(), items: [{ ...item, color: "Visite estafa.com ya" }] }, /color unknown/);
  rejects({ ...base(), items: [{ ...item, color: "negro" }] }, /color unknown/);
});
test("every color the store shows is accepted for its frame", async () => {
  const { default: catalog } = await import("../src/data/catalog.generated.json", { with: { type: "json" } });
  for (const f of catalog.frames) for (const c of f.colors) {
    validateOrder({ ...base(), items: [{ ...base().items[0], slug: f.slug, color: c.name }] });
  }
});

// ---------- Lens panel (2026-12-15): every pair sends its own receta, "photo", "sinreceta", address ----------
test("lens panel order: every pair with its own receta, photo mode kept per pair", () => {
  const item = base().items[0];
  const o = validateOrder({
    ...base(), prescription: "whatsapp", rx: null,
    items: [
      { ...item, lens: "progresivos", extras: ["fotocromaticos", "delgado", "antirreflejo"], rx_override: { prescription: "typed", rx: reading } },
      { ...item, slug: "apollo", color: "Gris mate", lens: "sencilla", extras: [], qty: 1, rx_override: { prescription: "photo", rx: null } },
      { ...item, slug: "apollo", color: "Gris mate", lens: "sinreceta", extras: ["sol"], qty: 1, rx_override: { prescription: "none", rx: null } },
      { ...item, lens: "nose", extras: [], qty: 1, rx_override: { prescription: "whatsapp", rx: null } },
    ],
  });
  assert.deepEqual(o.items.map((i) => i.rx_override?.prescription), ["typed", "photo", "none", "whatsapp"]);
  assert.deepEqual(o.items[0].rx_override?.rx, reading);
  assert.deepEqual(o.items[0].extras, ["fotocromaticos", "delgado", "antirreflejo"]);
  assert.equal(o.items[2].lens, "sinreceta");
});
test("lens panel order: photo is a per-pair mode only, and carries no numbers", () => {
  rejects({ ...base(), prescription: "photo", rx: null }, /prescription/);
  rejects(withPairs({ prescription: "photo", rx: reading }), /rx only with typed/);
});
test("sin receta pairs cannot carry a receta", () => {
  const item = { ...base().items[0], lens: "sinreceta" };
  validateOrder({ ...base(), items: [{ ...item, rx_override: { prescription: "none" } }] });
  validateOrder({ ...base(), items: [item] });
  rejects({ ...base(), items: [{ ...item, rx_override: { prescription: "typed", rx: reading } }] }, /sin receta/);
  rejects({ ...base(), items: [{ ...item, rx_override: { prescription: "photo" } }] }, /sin receta/);
});
test("district and address are required, cleaned and capped; distrito must belong to the cantón", () => {
  const o = validateOrder({ ...base(), district: "  San  Rafael ", address_line: "200 m norte de la iglesia,   casa verde" });
  assert.equal(o.district, "San Rafael");
  assert.equal(o.address_line, "200 m norte de la iglesia, casa verde");
  rejects({ ...base(), address_line: "casa\tverde" }, /address_line characters/);
  const noD = base() as any; delete noD.district; rejects(noD, /district/);
  const noA = base() as any; delete noA.address_line; rejects(noA, /address_line/);
  rejects({ ...base(), district: "" }, /district/);
  rejects({ ...base(), address_line: "   " }, /address_line/);
  rejects({ ...base(), address_line: "casa" }, /address_line length/);
  rejects({ ...base(), district: "Carmen" }, /district not in canton/); // Carmen is in San José cantón, not Escazú
  rejects({ ...base(), district: "x".repeat(81) }, /district length/);
  rejects({ ...base(), address_line: "x".repeat(301) }, /address_line length/);
  rejects({ ...base(), address_line: "<script>" }, /address_line characters/);
});

test("email is required and checked (2026-12-16)", () => {
  const noE = base() as any; delete noE.email; rejects(noE, /email/);
  rejects({ ...base(), email: "" }, /email/);
  rejects({ ...base(), email: "no-es-email" }, /email/);
  assert.equal(validateOrder({ ...base(), email: "Maria@Example.COM" }).email, "maria@example.com");
});

test("WhatsApp: Costa Rican 8 digits or international with + (2026-12-16)", () => {
  assert.equal(validateOrder({ ...base(), whatsapp: "8888 7777" }).whatsapp, "+50688887777");
  assert.equal(validateOrder({ ...base(), whatsapp: "+1 305 555 1234" }).whatsapp, "+13055551234");
  assert.equal(validateOrder({ ...base(), whatsapp: "+506 8888 7777" }).whatsapp, "+50688887777");
  rejects({ ...base(), whatsapp: "13055551234" }, /whatsapp/); // international needs the +
  rejects({ ...base(), whatsapp: "+1 23" }, /whatsapp/);
  rejects({ ...base(), whatsapp: "" }, /whatsapp/);
});

test("distritos data: 7 provincias, 84 cantones, every cantón has distritos", async () => {
  const { DISTRITOS } = await import("../src/data/distritos.ts");
  const { PROVINCES } = await import("../src/lib/provinces.ts");
  assert.equal(Object.keys(DISTRITOS).length, 7);
  let n = 0;
  for (const [prov, cantons] of Object.entries(PROVINCES)) {
    assert.deepEqual(Object.keys(DISTRITOS[prov]).sort(), [...cantons].sort(), prov);
    for (const c of cantons) { n++; assert.ok(DISTRITOS[prov][c].length >= 1, prov + " / " + c); }
  }
  assert.equal(n, 84);
});

// ---------- EyeBuyDirect ranges and the thickness rule (2026-12-15 addendum) ----------
const typedPair = (rx: unknown, extras: string[] = []) => ({ ...base(), items: [{ ...base().items[0], lens: "sencilla", extras, rx_override: { prescription: "typed", rx } }] });
const rxOf = (sph: number, cyl = 0, more: Record<string, unknown> = {}) => ({ od: { sph, cyl, axis: cyl ? 90 : null, add: null }, oi: { sph: 0, cyl: 0, axis: null, add: null }, pd: { single: 63 }, ...more });

test("receta ranges: SPH -16 to +12, CYL ±6, eje 0 to 180, ADD to +8, DP 46 to 80, half DP 23 to 40", () => {
  validateOrder(typedPair(rxOf(12), ["ultradelgado"]));
  validateOrder(typedPair(rxOf(-16), ["ultradelgado"]));
  rejects(typedPair(rxOf(-16.25), ["ultradelgado"]), /sph/);
  rejects(typedPair(rxOf(12.25), ["ultradelgado"]), /sph/);
  rejects(typedPair(rxOf(0, -6.25), ["ultradelgado"]), /cyl/);
  const ax0 = rxOf(-1, -0.5); (ax0.od as any).axis = 0; validateOrder(typedPair(ax0));
  const ax181 = rxOf(-1, -0.5); (ax181.od as any).axis = 181; rejects(typedPair(ax181), /axis/);
  const add8 = rxOf(1); (add8.od as any).add = 8; validateOrder(typedPair(add8));
  const add825 = rxOf(1); (add825.od as any).add = 8.25; rejects(typedPair(add825), /add/);
  validateOrder(typedPair(rxOf(-1, 0, { pd: { single: 46 } })));
  validateOrder(typedPair(rxOf(-1, 0, { pd: { single: 80 } })));
  rejects(typedPair(rxOf(-1, 0, { pd: { single: 45 } })), /pd/);
  rejects(typedPair(rxOf(-1, 0, { pd: { single: 81 } })), /pd/);
  validateOrder(typedPair(rxOf(-1, 0, { pd: { right: 23, left: 40 } })));
  rejects(typedPair(rxOf(-1, 0, { pd: { right: 22.5, left: 30 } })), /pd/);
});
test("thickness must match the receta's lens index, and the index is stored", () => {
  assert.equal(validateOrder(typedPair(rxOf(-4))).items[0].rx_override?.lens_index, "1.59");
  rejects(typedPair(rxOf(-4.25)), /too thin/);
  assert.equal(validateOrder(typedPair(rxOf(-4.25), ["delgado"])).items[0].rx_override?.lens_index, "1.60");
  validateOrder(typedPair(rxOf(-9), ["altoindice"])); // older "alto índice" counts as más delgado
  assert.equal(validateOrder(typedPair(rxOf(-9), ["ultradelgado"])).items[0].rx_override?.lens_index, "1.67");
  rejects(typedPair(rxOf(-9.25), ["delgado"]), /too thin/);
  rejects(typedPair(rxOf(0, -4.25), ["delgado"]), /too thin/);
  assert.equal(validateOrder(typedPair(rxOf(0, -4.25), ["ultradelgado"])).items[0].rx_override?.lens_index, "1.74");
  // Photo or later: nothing forced, no index.
  const photo = validateOrder({ ...base(), items: [{ ...base().items[0], extras: [], rx_override: { prescription: "photo" } }] });
  assert.equal(photo.items[0].rx_override?.lens_index, undefined);
  // The browser cannot send its own index.
  rejects({ ...base(), items: [{ ...base().items[0], rx_override: { prescription: "typed", rx: rxOf(-1), lens_index: "1.50" } }] }, /unknown/);
});
