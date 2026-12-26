// Copied from ../src/lib/tracking.ts (Astro site).
// Meta Pixel (browser side). Public pages only: the board under /admin never loads this.
// Values are frame prices only (lenses are quoted later), currency USD. Never pass names,
// phones, receta, province/canton or free text: only slugs, frame names and counts.
// Every event carries an eventID. The funnel events in CAPI_EVENTS are also sent to our own POST /api/capi with the
// same id, so Meta counts the browser and server copies once. The server copies of Lead and Purchase come from
// POST /api/order, so neither is in CAPI_EVENTS.
// Every call is wrapped so a blocked or broken pixel can never stop the cart or checkout.

import { isAdminPath } from "./posthog.ts";

export const META_PIXEL_ID = "3281712312220105";
export const CAPI_EVENTS = ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Contact"] as const;
const SRC = "https://connect.facebook.net/en_US/fbevents.js";

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[][]; callMethod?: (...a: unknown[]) => void; loaded?: boolean; version?: string; push?: unknown };

/** Sets up the standard fbq queue, turns off automatic matching/config, inits, loads fbevents.js once. */
export function initPixel() {
  try {
    const w = window as any;
    if (w.__lpvPixel) return;
    w.__lpvPixel = true;
    if (!w.fbq) {
      const q: Fbq = function (...args: unknown[]) {
        q.callMethod ? q.callMethod(...args) : q.queue!.push(args);
      };
      q.queue = [];
      q.loaded = true;
      q.version = "2.0";
      q.push = q;
      w.fbq = w._fbq = q;
      // Let our PageView repeat within one visit.
      (q as any).allowDuplicatePageViews = true;
      const s = document.createElement("script");
      s.async = true;
      s.src = SRC;
      document.head.append(s);
    }
    // We send PageView ourselves on every route change (with an eventID). Stop fbevents.js from adding its own on
    // history.pushState, also when an fbq object was on the page before us.
    w.fbq.disablePushState = true;
    w.fbq("set", "autoConfig", false, META_PIXEL_ID);
    w.fbq.disablePushState = true;
    w.fbq("init", META_PIXEL_ID);
  } catch {}
}

/** Unique id shared by the browser and server copies of one event. */
export function newEventId(): string {
  try {
    return `lpv-${crypto.randomUUID()}`;
  } catch {
    return `lpv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

/** The ad click id of this visit: from the URL, else what SiteRuntime kept from the landing page. */
function fbclid(): string | undefined {
  try {
    return new URLSearchParams(location.search).get("fbclid") || JSON.parse(sessionStorage.getItem("lpv_src") || "{}").fbclid || undefined;
  } catch {
    return undefined;
  }
}

/** Server copy of one Pixel event. keepalive: it finishes even when the tap leaves the page. Fails soft. */
function sendCapi(event: string, eventID: string, params: Record<string, unknown>) {
  try {
    fetch("/api/capi", {
      method: "POST",
      keepalive: true,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_name: event,
        event_id: eventID,
        event_source_url: location.origin + location.pathname,
        custom_data: params,
        fbclid: fbclid(),
      }),
    }).catch(() => {});
  } catch {}
}

export function track(event: string, params: Record<string, unknown> = {}, eventID: string = newEventId()) {
  try {
    if (isAdminPath(location.pathname)) return;
  } catch {
    return;
  }
  // A page's PageView always goes first: on a direct landing, ViewContent can be ready before SiteRuntime's idle start.
  if (event !== "PageView") pageView(location.pathname);
  try {
    initPixel();
    const fbq = (window as any).fbq;
    if (typeof fbq === "function") fbq("track", event, params, { eventID });
  } catch {}
  // Sent even when an ad blocker stops the Pixel.
  if ((CAPI_EVENTS as readonly string[]).includes(event)) sendCapi(event, eventID, params);
}

let lastPage = "";

/** One PageView per path change; calling it again for the same path does nothing. Never on /admin. */
export function pageView(pathname: string) {
  if (pathname === lastPage) return;
  lastPage = pathname;
  track("PageView");
}

type Line = { slug: string; price: number; qty: number };

/** Cart-level fields shared by InitiateCheckout, Lead and Purchase. */
export function cartParams(items: Line[]) {
  return {
    content_ids: items.map((i) => i.slug),
    content_type: "product",
    num_items: items.reduce((n, i) => n + i.qty, 0),
    value: items.reduce((n, i) => n + i.price * i.qty, 0),
    currency: "USD",
  };
}

/** True when /api/order saved the order: 201, or the idempotent already-saved 200 with ok:true. */
export async function orderWasSaved(res: Response): Promise<boolean> {
  if (res.status !== 201 && res.status !== 200) return false;
  try {
    const body = (await res.json()) as { ok?: unknown };
    return body.ok === true;
  } catch {
    return false;
  }
}
