// Meta Conversions API, matched to the browser Pixel by event_name + event_id.
// 1. Lead and Purchase: built here from a saved order (POST /api/order) and sent in one call, both with
//    event_id = the LPV order code. user_data carries device
//    signals plus SHA-256 hashes of email, phone, first name, last name and country (never the plain values, never
//    address or receta). The privacy page says so: keep the two in step.
// 2. PageView, ViewContent, AddToCart, InitiateCheckout, Contact: relayed from POST /api/capi with device signals only.
// Every failure is swallowed: this can never change the order answer or block the page.
// Based on ../functions/_lib/capi.ts (Astro site).
import type { CleanOrder } from "./validate.ts";
import { sha256Hex } from "./guards.ts";
import { isAdminPath } from "../posthog.ts";
import { CAPI_EVENTS, META_PIXEL_ID as BROWSER_PIXEL_ID } from "../tracking.ts";

type Env = Pick<AppEnv, "META_CAPI_TOKEN" | "META_TEST_EVENT_CODE">;

export const META_PIXEL_ID = BROWSER_PIXEL_ID;
const GRAPH = `https://graph.facebook.com/v21.0/${META_PIXEL_ID}/events`;
const TIMEOUT_MS = 4000;

export interface UserData {
  client_ip_address?: string; client_user_agent?: string; fbp?: string; fbc?: string;
  em?: string; ph?: string; fn?: string; ln?: string; country?: string;
}

export interface CustomData {
  content_ids?: string[]; content_name?: string; content_type?: "product"; num_items?: number; value?: number; currency?: "USD";
}

export interface CapiEvent {
  event_name: string;
  event_time: number;
  event_id: string;
  action_source: "website";
  event_source_url: string;
  user_data: UserData;
  custom_data: CustomData;
}

const CTRL = /[\u0000-\u001f\u007f]/;
const FBCLID = /^[A-Za-z0-9_-]{1,500}$/;

function cookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return undefined;
}

/** Loose check for Meta's fb.<n>.<ts>.<id> cookie values. */
const fbCookie = (v: string | undefined) => (v && v.startsWith("fb.") && v.length <= 600 && !CTRL.test(v) ? v : undefined);

/** Always a URL on the request's own host; the client only picks the path. */
function sourceUrl(order: CleanOrder, request: Request): string {
  const host = new URL(request.url).host;
  const base = `https://${host}`;
  for (const p of [order.utm.landing, order.page, "/checkout"]) {
    if (!p || !p.startsWith("/") || p.startsWith("//") || p.includes("\\") || CTRL.test(p)) continue;
    try {
      const u = new URL(p, base);
      if (u.host === host) return `${base}${u.pathname}`;
    } catch {}
  }
  return `${base}/checkout`;
}

/** IP, browser and Meta's cookies; fbc falls back to the ad click id. */
function deviceData(request: Request, fbclid: string, now: number): UserData {
  const h = request.headers;
  const user_data: UserData = {};
  const ip = (h.get("CF-Connecting-IP") ?? "").trim();
  if (ip && ip.length <= 64 && !CTRL.test(ip)) user_data.client_ip_address = ip;
  const ua = (h.get("User-Agent") ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 512);
  if (ua) user_data.client_user_agent = ua;
  const cookies = h.get("Cookie");
  const fbp = fbCookie(cookie(cookies, "_fbp"));
  if (fbp) user_data.fbp = fbp;
  let fbc = fbCookie(cookie(cookies, "_fbc"));
  if (!fbc && FBCLID.test(fbclid)) fbc = `fb.1.${now}.${fbclid}`;
  if (fbc) user_data.fbc = fbc;
  return user_data;
}

/** Meta's normalized forms, hashed: em, ph (with 506 for 8-digit numbers), fn, ln, country. */
async function hashedData(order: CleanOrder): Promise<UserData> {
  let phone = order.whatsapp.replace(/\D/g, "");
  if (phone.length === 8) phone = `506${phone}`;
  const [first = "", ...last] = order.name.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\s]/gu, "").split(/\s+/).filter(Boolean);
  const plain: [keyof UserData, string][] = [
    ["em", order.email.trim().toLowerCase()], ["ph", phone], ["fn", first], ["ln", last.join(" ")], ["country", "cr"],
  ];
  const out: UserData = {};
  for (const [k, v] of plain) if (v) out[k] = await sha256Hex(v);
  return out;
}

/** Builds the Lead event. custom_data mirrors cartParams() in src/lib/tracking.ts. */
export async function buildLeadEvent(order: CleanOrder, request: Request, now = Date.now()): Promise<CapiEvent> {
  return {
    event_name: "Lead",
    event_time: Math.floor(now / 1000),
    event_id: order.ref,
    action_source: "website",
    event_source_url: sourceUrl(order, request),
    user_data: { ...deviceData(request, order.utm.fbclid, now), ...(await hashedData(order)) },
    custom_data: {
      content_ids: order.items.map((i) => i.slug),
      content_type: "product",
      num_items: order.items.reduce((n, i) => n + i.qty, 0),
      value: order.frame_subtotal,
      currency: "USD",
    },
  };
}

const EVENT_ID = /^[A-Za-z0-9_.-]{6,64}$/;
const SLUG = /^[a-z0-9-]{1,60}$/;
const PERSONAL = /@|(?:\d[\s-]?){8,}/;

/** Only the Pixel's product fields, each checked; anything else is dropped. */
function safeCustomData(v: unknown): CustomData {
  const out: CustomData = {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return out;
  const d = v as Record<string, unknown>;
  if (Array.isArray(d.content_ids)) {
    const ids = d.content_ids.slice(0, 20).filter((x): x is string => typeof x === "string" && SLUG.test(x));
    if (ids.length) out.content_ids = ids;
  }
  const name = d.content_name;
  if (typeof name === "string" && name && name.length <= 160 && !CTRL.test(name) && !PERSONAL.test(name)) out.content_name = name;
  if (d.content_type === "product") out.content_type = "product";
  if (Number.isInteger(d.num_items) && (d.num_items as number) >= 0 && (d.num_items as number) <= 100) out.num_items = d.num_items as number;
  if (typeof d.value === "number" && Number.isFinite(d.value) && d.value >= 0 && d.value <= 10000) out.value = d.value;
  if (d.currency === "USD") out.currency = "USD";
  return out;
}

/** Validates one POST /api/capi body and builds the server event. null = refuse. */
export function buildBrowserEvent(body: unknown, request: Request, now = Date.now()): CapiEvent | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.event_name !== "string" || !(CAPI_EVENTS as readonly string[]).includes(b.event_name)) return null;
  if (typeof b.event_id !== "string" || !EVENT_ID.test(b.event_id)) return null;
  if (typeof b.event_source_url !== "string" || b.event_source_url.length > 2000) return null;
  const own = new URL(request.url);
  let url: URL;
  try { url = new URL(b.event_source_url); } catch { return null; }
  if (url.host !== own.host || url.protocol !== own.protocol || url.username || url.password || isAdminPath(url.pathname)) return null;
  return {
    event_name: b.event_name,
    event_time: Math.floor(now / 1000),
    event_id: b.event_id,
    action_source: "website",
    event_source_url: `${url.origin}${url.pathname}`,
    user_data: deviceData(request, typeof b.fbclid === "string" ? b.fbclid : "", now),
    custom_data: safeCustomData(b.custom_data),
  };
}

export type CapiResult = { ok: true; events_received: number } | { ok: false; status: number };

/** Sends one or more events in one call. Resolves either way; never throws, never logs. status: Meta's, or 503 no token, 504 timeout, 502 error. */
export async function sendEvent(env: Env, events: CapiEvent | CapiEvent[], fetchImpl: typeof fetch = fetch, timeoutMs = TIMEOUT_MS): Promise<CapiResult> {
  const token = env.META_CAPI_TOKEN;
  if (!token) return { ok: false, status: 503 };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const body: Record<string, unknown> = { data: Array.isArray(events) ? events : [events], access_token: token };
    if (env.META_TEST_EVENT_CODE) body.test_event_code = env.META_TEST_EVENT_CODE;
    const res = await fetchImpl(GRAPH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    if (!res.ok) return { ok: false, status: res.status };
    const out = (await res.json().catch(() => ({}))) as { events_received?: number };
    return { ok: true, events_received: Number(out.events_received) || 0 };
  } catch {
    return { ok: false, status: ctl.signal.aborted ? 504 : 502 };
  } finally {
    clearTimeout(timer);
  }
}

/** The order route's send: the Lead plus an identical Purchase in one call, and one log line without token or payload. */
export async function sendOrderEvents(env: Env, lead: CapiEvent, fetchImpl: typeof fetch = fetch, timeoutMs = TIMEOUT_MS): Promise<void> {
  if (!env.META_CAPI_TOKEN) return;
  const r = await sendEvent(env, [lead, { ...lead, event_name: "Purchase" }], fetchImpl, timeoutMs);
  if (r.ok) console.log(`capi order ok events_received=${r.events_received} ref=${lead.event_id}`);
  else console.warn(`capi order failed status=${r.status === 504 ? "timeout" : r.status === 502 ? "error" : r.status}`);
}
