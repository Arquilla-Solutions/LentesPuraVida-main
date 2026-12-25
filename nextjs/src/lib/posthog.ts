// PostHog product analytics (POSTHOG_TRACKING_PLAN.md). Started by SiteRuntime after the page is idle, the same
// moment as the Meta Pixel, so first paint never waits for it. Everything stays on our own domain: the library is
// bundled into our files (slim build + analytics and replay add-ons) and talks to /pv-data, which worker.ts forwards
// to PostHog US. No key (NEXT_PUBLIC_POSTHOG_KEY empty or unset) = nothing loads and every call is a quiet no-op.
// Never on /admin. Never throws: a blocked or broken tracker can never stop the cart or checkout.
//
// Privacy: event properties only ever carry slugs, frame names, steps, counts, placements and the order code.
// sanitizeProps() drops any key that could hold a name, phone, email, address or receta value, and any string that
// looks like an email or phone number, before anything leaves the browser. Recordings mask every input; the receta
// form and photo carry .ph-no-capture, personal details on checkout and thank-you carry .ph-mask.
import type { CaptureOptions, PostHog, PostHogConfig } from "posthog-js/dist/module.slim";

type Value = string | number | boolean | null;
export type Props = Record<string, Value | Value[] | undefined>;

/** Property keys that are never sent (compared lowercased, without _ or -). */
const PII_KEYS = new Set([
  "name", "nombre", "firstname", "lastname", "fullname", "customer", "cliente",
  "phone", "tel", "telefono", "teléfono", "celular", "whatsapp", "wa", "email", "correo", "mail",
  "address", "direccion", "dirección", "senas", "señas", "otrassenas", "province", "provincia", "canton", "cantón",
  "distrito", "zip", "postal", "cedula", "cédula", "id_number",
  "rx", "receta", "prescription", "rxoverride", "sph", "esf", "esfera", "cyl", "cil", "cilindro", "axis", "eje",
  "add", "adicion", "adición", "dp", "pd", "pupillary", "od", "oi", "prism", "prisma",
  "notes", "note", "notas", "message", "msg", "text", "photo", "foto",
]);
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE = /(?:\+?\d[\s-]?){8,}/;
const normKey = (k: string) => k.toLowerCase().replace(/[_-]/g, "");
/** Ad ids (Meta campaign and ad ids are long digit runs) are not phone numbers: only the email check for these keys. */
const AD_KEY = /^(utm_[a-z]+|fbclid|gclid)$/;

/** PostHog's own keys without a `$`. Without them an event is lost; their digit runs are not phone numbers. */
const POSTHOG_KEYS = new Set(["distinct_id", "token"]);

const AD_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];

/** The landing page's ad params (SiteRuntime keeps them for the visit), so they stay on events after navigation. */
function adParams(): Props {
  try {
    const src = JSON.parse(sessionStorage.getItem("lpv_src") || "{}") as Record<string, unknown>;
    return sanitizeProps(Object.fromEntries(AD_PARAMS.filter((k) => typeof src[k] === "string" && src[k]).map((k) => [k, src[k]])));
  } catch {
    return {};
  }
}

/** True when a value could be personal data (an email or a phone-like run of 8+ digits). */
const looksPersonal = (v: unknown) => typeof v === "string" && (EMAIL.test(v) || PHONE.test(v));

/** Copy of `props` with personal keys and personal-looking values removed. Strings capped at 200 characters. */
export function sanitizeProps(props: Record<string, unknown> = {}): Props {
  const out: Props = {};
  for (const [k, v] of Object.entries(props)) {
    if (PII_KEYS.has(normKey(k)) || /^(rx|receta|customer|cliente)/i.test(k)) continue;
    if (v === undefined || v === null || typeof v === "number" || typeof v === "boolean") { out[k] = v as Value; continue; }
    if (typeof v === "string") { if (AD_KEY.test(k) ? !EMAIL.test(v) : !looksPersonal(v)) out[k] = v.slice(0, k === "fbclid" || k === "gclid" ? 500 : 200); continue; }
    if (Array.isArray(v)) {
      const arr = v.filter((x) => (typeof x === "string" && !looksPersonal(x)) || typeof x === "number" || typeof x === "boolean").map((x) => (typeof x === "string" ? x.slice(0, 200) : x));
      out[k] = arr as Value[];
    }
    // Objects and anything else: dropped.
  }
  return out;
}

/** PostHog's own `$` properties stay (URL, device, referrer...), except clicked-element text that looks personal. */
export function scrubEvent<T extends { event?: string; properties?: Record<string, unknown> } | null>(ev: T): T {
  if (!ev?.properties) return ev;
  const own: Record<string, unknown> = {};
  const custom: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(ev.properties)) (k.startsWith("$") || POSTHOG_KEYS.has(k) ? own : custom)[k] = v;
  if (looksPersonal(own.$el_text)) delete own.$el_text;
  const clean = Object.fromEntries(Object.entries(sanitizeProps(custom)).filter(([, v]) => v !== undefined));
  ev.properties = { ...(ev.event === "$snapshot" ? {} : adParams()), ...own, ...clean };
  return ev;
}

/** The key, read once; empty means PostHog stays off. Vite inlines NEXT_PUBLIC_* at build time. */
export function posthogKey(): string {
  try {
    return process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() || "";
  } catch {
    return "";
  }
}

/** /admin, /ADMIN, /%61dmin...: the board is never tracked. */
export function isAdminPath(pathname: string): boolean {
  let p = pathname;
  try { p = decodeURIComponent(p); } catch {}
  return /^\/+admin(\/|$)/i.test(p.replace(/\\/g, "/"));
}

/** Init settings (POSTHOG_TRACKING_PLAN.md section 3). */
export const POSTHOG_CONFIG = {
  api_host: "/pv-data",
  ui_host: "https://us.posthog.com",
  capture_pageview: "history_change",
  capture_pageleave: true,
  autocapture: true,
  capture_dead_clicks: true,
  rageclick: true,
  enable_heatmaps: true,
  person_profiles: "identified_only",
  advanced_disable_flags: true,
  disable_surveys: true,
  persistence: "localStorage+cookie",
  session_recording: { maskAllInputs: true, maskTextSelector: ".ph-mask", blockSelector: ".ph-no-capture", recordCrossOriginIframes: false },
} satisfies Partial<PostHogConfig>;

type Queued = [event: string, props: Props, opts?: CaptureOptions];
const MAX_QUEUE = 50;
let state: "idle" | "loading" | "ready" | "off" = "idle";
let client: PostHog | null = null;
const queue: Queued[] = [];

/** Loads and starts PostHog once. Events captured before this finishes are queued and sent right after. */
export async function initPostHog(): Promise<void> {
  if (state !== "idle" || typeof window === "undefined") return;
  const key = posthogKey();
  if (!key || isAdminPath(location.pathname)) { state = "off"; queue.length = 0; return; }
  state = "loading";
  try {
    const [{ posthog }, ext] = await Promise.all([import("posthog-js/dist/module.slim"), import("posthog-js/dist/extension-bundles")]);
    posthog.init(key, {
      ...POSTHOG_CONFIG,
      extensionClasses: { ...ext.AnalyticsExtensions, ...ext.SessionReplayExtensions },
      before_send: (ev) => scrubEvent(ev),
    });
    client = posthog;
    state = "ready";
    for (const [e, p, o] of queue.splice(0)) client.capture(e, p, o);
  } catch {
    state = "off";
    queue.length = 0;
  }
}

/** Sends one custom event (properties are sanitized). Queued until PostHog is ready; dropped when it is off. */
export function capture(event: string, props: Record<string, unknown> = {}, opts?: CaptureOptions): void {
  try {
    if (state === "off" || typeof window === "undefined" || isAdminPath(location.pathname)) return;
    const clean = sanitizeProps(props);
    if (state === "ready" && client) client.capture(event, clean, opts);
    else if (queue.length < MAX_QUEUE) queue.push([event, clean, opts]);
  } catch {}
}

/** WhatsApp taps leave the page right away: send with the beacon so the event is not lost. */
export const captureBeacon = (event: string, props: Record<string, unknown> = {}) => capture(event, props, { transport: "sendBeacon" });
