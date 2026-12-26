// Copied from ../tests/capi.test.ts; runs against the Next.js port.
// Meta Conversions API Lead: payload shape, privacy, and that nothing can break an order. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { META_PIXEL_ID, buildBrowserEvent, buildLeadEvent, sendEvent, sendOrderEvents } from "../src/lib/server/capi.ts";
import { capiUnderLimit } from "../src/lib/server/guards.ts";
import { META_PIXEL_ID as BROWSER_ID, cartParams } from "../src/lib/tracking.ts";
import type { CleanOrder } from "../src/lib/server/validate.ts";
type Env = AppEnv;

const NOW = 1_764_000_000_123;
const TOKEN = "EAAsecret-token-value";
const order = (over: Partial<CleanOrder> = {}, utm: Partial<CleanOrder["utm"]> = {}): CleanOrder => ({
  ref: "LPV-ABCDE", name: "María Prueba", whatsapp: "+50688887777", email: "", province: "Heredia", canton: "Belén", district: "", address_line: "",
  prescription: "typed", rx: { od: { sph: -1.25, cyl: 0, axis: null, add: null }, oi: { sph: -1, cyl: 0, axis: null, add: null }, pd: null },
  payment: "SINPE Móvil",
  items: [
    { slug: "november", frame: "November", color: "Negro", lens: "sencilla", extras: [], qty: 2, frame_price: 30, rx_override: null },
    { slug: "aurora", frame: "Aurora", color: "Carey", lens: "sencilla", extras: [], qty: 1, frame_price: 45,
      rx_override: { prescription: "whatsapp", rx: null, for: "Abuela Rosa" } },
  ],
  frame_subtotal: 105, page: "/checkout", turnstile: "tok",
  utm: { utm_source: "", utm_medium: "", utm_campaign: "", utm_content: "", utm_term: "", fbclid: "", gclid: "", landing: "", ...utm },
  ...over,
});
const req = (headers: Record<string, string> = {}) =>
  new Request("https://lentespuravida.com/api/order", {
    method: "POST",
    headers: { "CF-Connecting-IP": "203.0.113.9", "User-Agent": "Mozilla/5.0 Test", ...headers },
  });
const env = (over: Partial<Env> = {}) => ({ META_CAPI_TOKEN: TOKEN, ...over }) as Env;

function spyFetch(res: () => Response | Promise<Response>) {
  const calls: { url: string; init: RequestInit }[] = [];
  const f = (async (url: string, init: RequestInit) => { calls.push({ url, init }); return res(); }) as unknown as typeof fetch;
  return { f, calls };
}
async function captureLogs(fn: () => Promise<void>) {
  const lines: string[] = [];
  const { log, warn, error } = console;
  console.log = console.warn = console.error = (...a: unknown[]) => { lines.push(a.map(String).join(" ")); };
  try { await fn(); } finally { Object.assign(console, { log, warn, error }); }
  return lines;
}

test("pixel id matches the browser pixel", async () => {
  assert.equal(META_PIXEL_ID, BROWSER_ID);
  assert.equal(META_PIXEL_ID, "3281712312220105");
});

test("payload shape, event_id = ref, custom_data mirrors cartParams()", async () => {
  const e = await buildLeadEvent(order(), req(), NOW);
  assert.equal(e.event_name, "Lead");
  assert.equal(e.event_id, "LPV-ABCDE");
  assert.equal(e.event_time, Math.floor(NOW / 1000));
  assert.equal(e.action_source, "website");
  assert.equal(e.event_source_url, "https://lentespuravida.com/checkout");
  const browser = cartParams([{ slug: "november", price: 30, qty: 2 }, { slug: "aurora", price: 45, qty: 1 }]);
  assert.deepEqual(e.custom_data, browser);
  const { em, ph, fn, ln, country, ...device } = e.user_data;
  assert.deepEqual(device, { client_ip_address: "203.0.113.9", client_user_agent: "Mozilla/5.0 Test" });
});

test("only allowed user_data keys, no plain personal data anywhere", async () => {
  const e = await buildLeadEvent(order({ email: "maria@example.com" }, { fbclid: "abc123" }), req({ Cookie: "_fbp=fb.1.1.222; _fbc=fb.1.1.333; other=x" }), NOW);
  for (const k of Object.keys(e.user_data)) assert.ok(["client_ip_address", "client_user_agent", "fbp", "fbc", "em", "ph", "fn", "ln", "country"].includes(k), k);
  const s = JSON.stringify(e);
  for (const bad of ["María", "maría", "Prueba", "prueba", "maria@", "88887777", "Heredia", "Belén", "Rosa", "sph", "SINPE", "Negro", "Carey", "sencilla", '"rx', "whatsapp", '"name"', "province", "canton", "prescription"]) {
    assert.ok(!s.includes(bad), `leaked ${bad}`);
  }
});

const sha = (v: string) => createHash("sha256").update(v).digest("hex");

test("Lead user_data: SHA-256 of the normalized email, phone, names and country", async () => {
  const u = (await buildLeadEvent(order({ name: "  María  de la O'Prueba ", email: " Maria@Example.COM " }), req(), NOW)).user_data;
  assert.equal(u.em, sha("maria@example.com"));
  assert.equal(u.ph, sha("50688887777"));
  assert.equal(u.fn, sha("maría"));
  assert.equal(u.ln, sha("de la oprueba"));
  assert.equal(u.country, sha("cr"));
  const short = (await buildLeadEvent(order({ whatsapp: "8888-7777", name: "Ana" }), req(), NOW)).user_data;
  assert.equal(short.ph, sha("50688887777"));
  assert.ok(!("ln" in short) && !("em" in short));
});

test("fbc from cookie wins over fbclid", async () => {
  const e = await buildLeadEvent(order({}, { fbclid: "clickid" }), req({ Cookie: "_fbc=fb.1.111.cookieclick; _fbp=fb.1.2.3" }), NOW);
  assert.equal(e.user_data.fbc, "fb.1.111.cookieclick");
  assert.equal(e.user_data.fbp, "fb.1.2.3");
});
test("fbc built from fbclid when no cookie", async () => {
  const e = await buildLeadEvent(order({}, { fbclid: "IwAR_abc-123" }), req(), NOW);
  assert.equal(e.user_data.fbc, `fb.1.${NOW}.IwAR_abc-123`);
  assert.equal(e.user_data.fbp, undefined);
});
test("no fbc when neither cookie nor fbclid", async () => {
  const e = await buildLeadEvent(order(), req({ Cookie: "a=b" }), NOW);
  assert.ok(!("fbc" in e.user_data) && !("fbp" in e.user_data));
});
test("bad cookie values and bad fbclid are dropped", async () => {
  const long = "fb.1.1." + "x".repeat(700);
  for (const c of [`_fbp=${long}; _fbc=${long}`, "_fbp=evil; _fbc=notfb.1.2", "_fbp=fb.1\u0001.2; _fbc=fb.\u007f"]) {
    const e = await buildLeadEvent(order({}, { fbclid: "bad id<>" }), req({ Cookie: c }), NOW);
    assert.ok(!("fbp" in e.user_data) && !("fbc" in e.user_data), c);
  }
});
test("empty IP and user agent are omitted, user agent capped at 512", async () => {
  const e = await buildLeadEvent(order(), new Request("https://lentespuravida.com/api/order"), NOW);
  assert.deepEqual(Object.keys(e.user_data).sort(), ["country", "fn", "ln", "ph"]);
  const e2 = await buildLeadEvent(order(), req({ "User-Agent": "U".repeat(2000) }), NOW);
  assert.equal(e2.user_data.client_user_agent!.length, 512);
});

test("event_source_url always on the request host", async () => {
  const url = async (landing: string, page = "") => (await buildLeadEvent(order({ page }, { landing }), req(), NOW)).event_source_url;
  assert.equal(await url("/lentes/november"), "https://lentespuravida.com/lentes/november");
  assert.equal(await url("", "/carrito"), "https://lentespuravida.com/carrito");
  assert.equal(await url("/lentes?x=1#y"), "https://lentespuravida.com/lentes");
  for (const weird of ["https://evil.example/x", "//evil.example/x", "/\\evil.example", "javascript:alert(1)", "/%2F%2Fevil", "lentes"]) {
    assert.ok((await url(weird)).startsWith("https://lentespuravida.com/"), weird);
  }
  assert.equal(await url("https://evil.example/x"), "https://lentespuravida.com/checkout");
});

test("missing token: no fetch call, nothing logged", async () => {
  const { f, calls } = spyFetch(() => new Response("{}"));
  const lines = await captureLogs(async () => sendOrderEvents(env({ META_CAPI_TOKEN: "" }), await buildLeadEvent(order(), req(), NOW), f));
  await sendOrderEvents({} as Env, await buildLeadEvent(order(), req(), NOW), f);
  assert.equal(calls.length, 0);
  assert.deepEqual(lines, []);
});

test("sends token in the body, not the URL; test_event_code only when set", async () => {
  const { f, calls } = spyFetch(() => new Response(JSON.stringify({ events_received: 2 })));
  const lines = await captureLogs(async () => {
    await sendOrderEvents(env(), await buildLeadEvent(order(), req(), NOW), f);
    await sendOrderEvents(env({ META_TEST_EVENT_CODE: "TEST123" }), await buildLeadEvent(order(), req(), NOW), f);
  });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, "https://graph.facebook.com/v21.0/3281712312220105/events");
  assert.ok(!calls[0].url.includes(TOKEN));
  const b0 = JSON.parse(String(calls[0].init.body));
  const b1 = JSON.parse(String(calls[1].init.body));
  assert.equal(b0.access_token, TOKEN);
  assert.ok(!("test_event_code" in b0));
  assert.equal(b1.test_event_code, "TEST123");
  assert.equal(b0.data[0].event_id, "LPV-ABCDE");
  assert.deepEqual(lines, ["capi order ok events_received=2 ref=LPV-ABCDE", "capi order ok events_received=2 ref=LPV-ABCDE"]);
});

test("Meta 400, fetch throwing, and timeout all resolve quietly without the token", async () => {
  const e = await buildLeadEvent(order(), req(), NOW);
  const r400 = spyFetch(() => new Response(JSON.stringify({ error: { message: `bad token ${TOKEN}` } }), { status: 400 }));
  const throws = (async () => { throw new Error(`boom ${TOKEN}`); }) as unknown as typeof fetch;
  const hangs = ((_u: string, init: RequestInit) => new Promise((_, reject) => {
    init.signal!.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
  })) as unknown as typeof fetch;
  const lines = await captureLogs(async () => {
    await sendOrderEvents(env(), e, r400.f);
    await sendOrderEvents(env(), e, throws);
    await sendOrderEvents(env(), e, hangs, 20);
  });
  assert.deepEqual(lines, ["capi order failed status=400", "capi order failed status=error", "capi order failed status=timeout"]);
  for (const l of lines) {
    assert.ok(!l.includes(TOKEN));
    assert.ok(!l.includes("203.0.113.9") && !l.includes("Mozilla"));
  }
});

test("order send: one POST with exactly Lead and Purchase, identical but for the name", async () => {
  const { f, calls } = spyFetch(() => new Response(JSON.stringify({ events_received: 2 })));
  const lead = await buildLeadEvent(order({ email: "maria@example.com" }, { fbclid: "abc123" }), req({ Cookie: "_fbp=fb.1.2.3" }), NOW);
  await captureLogs(() => sendOrderEvents(env(), lead, f));
  assert.equal(calls.length, 1);
  const { data } = JSON.parse(String(calls[0].init.body));
  assert.deepEqual(data.map((e: any) => e.event_name), ["Lead", "Purchase"]);
  const [a, b] = data;
  assert.equal(a.event_id, "LPV-ABCDE");
  assert.equal(b.event_id, "LPV-ABCDE");
  for (const k of ["em", "ph", "fn", "ln", "country", "client_ip_address", "client_user_agent", "fbp", "fbc"]) assert.ok(a.user_data[k], k);
  assert.deepEqual(b.user_data, a.user_data);
  assert.deepEqual(b.custom_data, a.custom_data);
  assert.deepEqual({ ...b, event_name: "Lead" }, a);
});

test("api/order route: sends the order events once, after the repeat check, and only for a new save", () => {
  const src = readFileSync(new URL("../app/api/order/route.ts", import.meta.url), "utf8");
  assert.equal(src.split("sendOrderEvents(env").length, 2);
  const at = ["if (seen) return", "env.DB.batch(stmts)", "sendOrderEvents(env"].map((s) => src.indexOf(s));
  assert.ok(at.every((n, i) => n > 0 && (i === 0 || n > at[i - 1])), String(at));
});

// ---------- POST /api/capi ----------
const capiReq = (headers: Record<string, string> = {}) =>
  new Request("https://lentespuravida.com/api/capi", { method: "POST", headers: { "CF-Connecting-IP": "203.0.113.9", "User-Agent": "UA", ...headers } });
const body = (over: Record<string, unknown> = {}) => ({
  event_name: "Contact", event_id: "LPV-AB23", event_source_url: "https://lentespuravida.com/lentes/bandon?x=1",
  custom_data: { content_name: "header", content_type: "product" }, ...over,
});

test("api/capi: builds the event with the browser's id and server-side signals", () => {
  const e = buildBrowserEvent(body({ fbclid: "IwAR_1" }), capiReq({ Cookie: "_fbp=fb.1.2.3" }), NOW)!;
  assert.deepEqual(e, {
    event_name: "Contact", event_time: Math.floor(NOW / 1000), event_id: "LPV-AB23", action_source: "website",
    event_source_url: "https://lentespuravida.com/lentes/bandon",
    user_data: { client_ip_address: "203.0.113.9", client_user_agent: "UA", fbp: "fb.1.2.3", fbc: `fb.1.${NOW}.IwAR_1` },
    custom_data: { content_name: "header", content_type: "product" },
  });
});

test("api/capi: only the allowlisted events, a sane id and our own public pages", () => {
  for (const name of ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Contact"]) assert.ok(buildBrowserEvent(body({ event_name: name }), capiReq()), name);
  for (const bad of [
    { event_name: "Lead" }, { event_name: "Purchase" }, { event_name: 1 }, { event_id: "" }, { event_id: "a b c d e f" }, { event_id: "x".repeat(65) },
    { event_source_url: "https://evil.example/" }, { event_source_url: "http://lentespuravida.com/" }, { event_source_url: "/lentes" },
    { event_source_url: "https://lentespuravida.com.evil.example/" }, { event_source_url: "https://lentespuravida.com/admin" },
  ]) assert.equal(buildBrowserEvent(body(bad), capiReq()), null, JSON.stringify(bad));
  for (const bad of [null, [], "x", 3]) assert.equal(buildBrowserEvent(bad, capiReq()), null);
});

test("api/capi: custom_data keeps only checked product fields, no user_data from the client", () => {
  const e = buildBrowserEvent(body({
    user_data: { em: "x" },
    custom_data: { content_ids: ["bandon", "Bad Slug", 3], content_name: "maria@example.com", value: -1, num_items: 1.5, currency: "CRC", email: "a@b.cr", phone: "88887777" },
  }), capiReq(), NOW)!;
  assert.deepEqual(e.custom_data, { content_ids: ["bandon"] });
  assert.deepEqual(Object.keys(e.user_data).sort(), ["client_ip_address", "client_user_agent"]);
});

test("api/capi: sendEvent reports Meta's count or status, never the token", async () => {
  const e = buildBrowserEvent(body(), capiReq(), NOW)!;
  const ok = spyFetch(() => new Response(JSON.stringify({ events_received: 1 })));
  assert.deepEqual(await sendEvent(env(), e, ok.f), { ok: true, events_received: 1 });
  assert.equal(JSON.parse(String(ok.calls[0].init.body)).data[0].event_id, "LPV-AB23");
  const bad = spyFetch(() => new Response(`{"error":"${TOKEN}"}`, { status: 400 }));
  assert.deepEqual(await sendEvent(env(), e, bad.f), { ok: false, status: 400 });
  assert.deepEqual(await sendEvent(env({ META_CAPI_TOKEN: "" }), e, ok.f), { ok: false, status: 503 });
});

test("api/capi route: same origin, JSON, body cap, then validation", () => {
  const src = readFileSync(new URL("../app/api/capi/route.ts", import.meta.url), "utf8");
  const order = ["sameOrigin(request)", "isJson(request)", "readCapped(request, MAX_BODY)", "buildBrowserEvent(", "sendEvent(env"].map((s) => src.indexOf(s));
  assert.ok(order.every((n, i) => n > 0 && (i === 0 || n > order[i - 1])), String(order));
});

/** Just enough D1 for underLimit(): one counter per key and window. */
function rateDb() {
  const rows = new Map<string, number>();
  const db = { prepare: () => ({ bind: (key: string, win: number) => ({ first: async () => {
    const count = (rows.get(`${key}@${win}`) ?? 0) + 1;
    rows.set(`${key}@${win}`, count);
    return { count };
  } }) }) } as unknown as D1Database;
  return { db, rows };
}

test("api/capi rate limit: 120 per IP per 10 minutes, hashed key, fail soft", async () => {
  const { db, rows } = rateDb();
  for (let i = 0; i < 120; i++) assert.equal(await capiUnderLimit(db, "203.0.113.9", "s", NOW), true);
  assert.equal(await capiUnderLimit(db, "203.0.113.9", "s", NOW), false);
  assert.equal(await capiUnderLimit(db, "203.0.113.10", "s", NOW), true);
  assert.equal(await capiUnderLimit(db, "203.0.113.9", "s", NOW + 600_000), true);
  for (const k of rows.keys()) assert.ok(k.startsWith("capi:") && !k.includes("203.0.113"), k);
  assert.equal(await capiUnderLimit(undefined, "203.0.113.9"), true);
  assert.equal(await capiUnderLimit({ prepare: () => { throw new Error("down"); } } as unknown as D1Database, "1.2.3.4"), true);
});

test("api/capi route: over the limit answers 429 before the body is read", () => {
  const src = readFileSync(new URL("../app/api/capi/route.ts", import.meta.url), "utf8");
  const at = src.indexOf('capiUnderLimit(env.DB, ip, env.RATE_SALT))) return fail(429');
  assert.ok(at > 0 && at < src.indexOf("readCapped(request"));
});
