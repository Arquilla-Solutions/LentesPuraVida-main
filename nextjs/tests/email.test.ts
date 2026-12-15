// Resend order emails: payload shape, headers, both recipients, the no-email case, and fail soft. Run: npm test
// fetch is always a mock here: no real email is ever sent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RESEND_URL, buildOrderEmails, sendOrderEmails } from "../src/lib/server/email.ts";
import { validateOrder } from "../src/lib/server/validate.ts";

const order = (email = "cliente@example.com") => validateOrder({
  type: "order", ref: "LPV-AB2CD", name: "María José Pérez", whatsapp: "8888 7777", email,
  province: "Heredia", canton: "Belén", district: "San Antonio", address_line: "Frente al parque", prescription: "whatsapp", payment: "SINPE Móvil",
  items: [
    { slug: "november", color: "Carey", lens: "progresivos", extras: ["azul", "delgado", "antirreflejo"], qty: 1,
      rx_override: { prescription: "typed", rx: { od: { sph: -1.25, cyl: -0.5, axis: 90, add: 2 }, oi: { sph: -1, cyl: 0, axis: null, add: 2 }, pd: { single: 63 } } } },
    { slug: "bandon", color: "Negro", lens: "sencilla", extras: [], qty: 2, rx_override: { prescription: "photo" } },
  ],
  turnstile: "tok",
});
const ENV = { RESEND_API_KEY: "re_test_key", ORDER_EMAIL_FROM: "Lentes Pura Vida <pedidos@lentespuravida.com>", ORDER_EMAIL_TO: "seb@example.com, papa@example.com" };

function mockFetch(status = 200) {
  const calls: { url: string; init: RequestInit }[] = [];
  const f = (async (url: string, init: RequestInit) => { calls.push({ url, init }); return new Response("{}", { status }); }) as unknown as typeof fetch;
  return { f, calls };
}
const quiet = async (fn: () => Promise<void>) => {
  const w = console.warn, l = console.log; const logs: string[] = [];
  console.warn = (m: string) => logs.push(m); console.log = (m: string) => logs.push(m);
  try { await fn(); } finally { console.warn = w; console.log = l; }
  return logs;
};

test("two emails: customer + internal, right payload and headers", async () => {
  const { f, calls } = mockFetch();
  const logs = await quiet(() => sendOrderEmails(ENV, order(), f));
  assert.equal(calls.length, 2);
  for (const c of calls) {
    assert.equal(c.url, RESEND_URL);
    assert.equal(c.init.method, "POST");
    const h = c.init.headers as Record<string, string>;
    assert.equal(h.Authorization, "Bearer re_test_key");
    assert.equal(h["Content-Type"], "application/json");
    const body = JSON.parse(String(c.init.body));
    assert.deepEqual(Object.keys(body).filter((k) => k !== "reply_to").sort(), ["from", "html", "subject", "text", "to"]);
    assert.equal(body.from, ENV.ORDER_EMAIL_FROM);
  }
  const [customer, internal] = calls.map((c) => JSON.parse(String(c.init.body)));
  assert.deepEqual(customer.to, ["cliente@example.com"]);
  assert.deepEqual(internal.to, ["seb@example.com", "papa@example.com"]);
  assert.equal(internal.reply_to, "cliente@example.com");
  assert.match(customer.subject, /LPV-AB2CD/);
  for (const t of [customer.text, customer.html]) {
    assert.match(t, /LPV-AB2CD/);
    assert.match(t, /Lentes November, color Carey\. Progresivos · Filtro de luz azul · Más delgado · Antirreflejo\. Receta: OD: Esf -1\.25 Cil -0\.50 Eje 90 Adic \+2\.00 · OI: Esf -1\.00 Adic \+2\.00 · DP: 63\. Índice recomendado 1\.50\. Sin graduación: \$45/);
    assert.match(t, /Lentes Bandon, color Negro\. Visión sencilla · Transparente · Estándar\. Receta: Foto por WhatsApp\. Sin graduación: \$60 \(2 pares, \$30 c\/u\)/);
    assert.match(t, /WhatsApp/);
    assert.match(t, /2 a 3 semanas/);
    assert.match(t, /SINPE Móvil o transferencia/);
    assert.doesNotMatch(t, /rastre|tarjeta|montura|armaz|—|–|10 a 14/i);
  }
  assert.match(internal.text, /\+50688887777/);
  assert.match(internal.text, /Envío a Frente al parque, San Antonio, Belén, Heredia\./);
  assert.match(customer.text, /Le confirmamos el precio final de los lentes por WhatsApp antes de cobrar\./);
  assert.ok(logs.some((l) => /order email sent ref=LPV-AB2CD kind=customer/.test(l)));
});

test("no customer email: only the internal copy", async () => {
  const { f, calls } = mockFetch();
  await quiet(() => sendOrderEmails(ENV, order(""), f));
  assert.equal(calls.length, 1);
  assert.deepEqual(JSON.parse(String(calls[0].init.body)).to, ["seb@example.com", "papa@example.com"]);
});

test("missing key: no request, one log line", async () => {
  const { f, calls } = mockFetch();
  const logs = await quiet(() => sendOrderEmails({ ...ENV, RESEND_API_KEY: "" }, order(), f));
  assert.equal(calls.length, 0);
  assert.ok(logs.some((l) => /order email skipped ref=LPV-AB2CD reason=no RESEND_API_KEY/.test(l)));
});

test("no sender or no recipients: nothing to send", () => {
  assert.equal(buildOrderEmails(order(), { ...ENV, ORDER_EMAIL_FROM: "" }).length, 0);
  assert.equal(buildOrderEmails(order(""), { ...ENV, ORDER_EMAIL_TO: "" }).length, 0);
});

test("Resend error status and a throwing fetch never throw", async () => {
  const { f } = mockFetch(500);
  const logs = await quiet(() => sendOrderEmails(ENV, order(), f));
  assert.ok(logs.some((l) => /order email failed .*status=500/.test(l)));
  const boom = (async () => { throw new Error("network down"); }) as unknown as typeof fetch;
  await assert.doesNotReject(quiet(() => sendOrderEmails(ENV, order(), boom)));
});

test("customer text is escaped in the HTML", () => {
  const o = order();
  o.items[0].color = "Carey <b>";
  const [mail] = buildOrderEmails(o, ENV);
  assert.match(mail.html, /Carey &lt;b&gt;/);
});

test("email field is optional and checked", () => {
  assert.equal(order("").email, "");
  assert.equal(order("Cliente@Example.COM").email, "cliente@example.com");
  assert.throws(() => order("no-es-email"));
});

test("internal copy goes to both inbox addresses from wrangler.jsonc (comma list, trimmed)", () => {
  const cfg = JSON.parse(readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8").replace(/^\s*\/\/.*$/gm, ""));
  const value: string = cfg.vars.ORDER_EMAIL_TO;
  // Backup arquillasolutions recipient removed: sebastian@lentespuravida.com delivery confirmed in Resend.
  assert.equal(value, "sebastian@lentespuravida.com,jarceq@lentespuravida.com");
  const [internal] = buildOrderEmails(order(""), { ...ENV, ORDER_EMAIL_TO: value });
  assert.deepEqual(internal.to, ["sebastian@lentespuravida.com", "jarceq@lentespuravida.com"]);
  const [spaced] = buildOrderEmails(order(""), { ...ENV, ORDER_EMAIL_TO: " sebastian@lentespuravida.com , jarceq@lentespuravida.com ," });
  assert.deepEqual(spaced.to, ["sebastian@lentespuravida.com", "jarceq@lentespuravida.com"]);
});
