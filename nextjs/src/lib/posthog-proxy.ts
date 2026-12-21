// First-party proxy for PostHog (POSTHOG_TRACKING_PLAN.md): the browser only ever talks to lentespuravida.com/pv-data,
// worker.ts forwards it to PostHog US. Ad blockers skip it more often and the page CSP stays 'self' only.
//   /pv-data/static/*, /pv-data/array/*  ->  https://us-assets.i.posthog.com/...  (the library's lazy files)
//   /pv-data/<anything else>             ->  https://us.i.posthog.com/...          (events, recordings)
// Cookies and credentials are never forwarded; the visitor IP is passed on so PostHog can tell visits apart.
// Paths that try to climb out (.., encoded slashes or dots, backslashes) are refused. Nothing outside /pv-data/
// is touched, so /admin and the rest of the site never reach this code.

export const POSTHOG_PREFIX = "/pv-data";
const API_HOST = "https://us.i.posthog.com";
const ASSET_HOST = "https://us-assets.i.posthog.com";
const DROP_HEADERS = ["cookie", "authorization", "proxy-authorization", "host", "cf-access-jwt-assertion", "cf-access-client-id", "cf-access-client-secret", "x-forwarded-host"];
const METHODS = new Set(["GET", "HEAD", "POST", "OPTIONS"]);

export type ProxyRoute = { kind: "none" } | { kind: "refuse" } | { kind: "forward"; target: string };

/** Where a request goes: not ours (none), refused (bad path), or forwarded to the PostHog URL. */
export function posthogRoute(url: URL): ProxyRoute {
  const path = url.pathname;
  if (path !== POSTHOG_PREFIX && !path.startsWith(`${POSTHOG_PREFIX}/`)) return { kind: "none" };
  const rest = path.slice(POSTHOG_PREFIX.length);
  let decoded: string;
  try { decoded = decodeURIComponent(rest); } catch { return { kind: "refuse" }; }
  if (!rest || rest === "/" || /%2f|%5c|%2e|%00/i.test(rest) || decoded.includes("\\") || decoded.includes("\0") || /(^|\/)\.\.?(\/|$)/.test(decoded) || decoded.includes("//")) return { kind: "refuse" };
  const host = /^\/(static|array)\//.test(rest) ? ASSET_HOST : API_HOST;
  return { kind: "forward", target: `${host}${rest}${url.search}` };
}

/** The request PostHog receives: same method, body and headers, minus cookies and credentials, plus the real IP. */
export function proxyRequest(request: Request, target: string): Request {
  const headers = new Headers(request.headers);
  for (const h of DROP_HEADERS) headers.delete(h);
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) headers.set("x-forwarded-for", ip);
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  return new Request(target, { method: request.method, headers, body: hasBody ? request.body : undefined, redirect: "manual", ...(hasBody ? { duplex: "half" } : {}) } as RequestInit);
}

/** Answers a /pv-data request, or returns null when the path is not ours. Never throws. */
export async function handlePostHogProxy(request: Request, fetcher: typeof fetch = fetch): Promise<Response | null> {
  const route = posthogRoute(new URL(request.url));
  if (route.kind === "none") return null;
  const plain = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
  if (route.kind === "refuse") return plain(400);
  if (!METHODS.has(request.method)) return plain(405);
  try {
    const res = await fetcher(proxyRequest(request, route.target));
    const out = new Response(res.body, res);
    out.headers.delete("set-cookie");
    out.headers.set("X-Robots-Tag", "noindex, nofollow");
    return out;
  } catch {
    return plain(502);
  }
}
