// Edge cache policy for pages (worker.ts). Why it is needed: vinext keeps its page cache in each Worker isolate's
// memory. The first render of a page in a fresh isolate is a cache MISS and goes out as "no-store, must-revalidate";
// only later HITs in that same isolate send s-maxage. Home gets enough traffic to stay warm, but the catalog and the
// 28 frame pages mostly land on cold isolates, so crawlers and Cloudflare saw no-store there (SEO_PLAN.md A.1).
// All these pages are fully static (prerendered at build), so the policy is set from the path, not from the MISS/HIT.
//
// Public pages: cache at the edge for an hour, serve stale for a day while refreshing.
// Cart, checkout, thank-you, API, admin and the PostHog proxy: never stored anywhere.

export const PAGE_CACHE = "public, s-maxage=3600, stale-while-revalidate=86400";
export const PRIVATE_CACHE = "private, no-cache, no-store, max-age=0, must-revalidate";

const PRIVATE = /^\/(carrito|checkout|pedido-recibido|admin|api|pv-data)(\/|$)/i;
const PUBLIC = /^\/(?:$|lentes(?:\/.*)?$|catalogo$|guias(?:\/.*)?$|lentes-y-tratamientos(?:\/.*)?$|como-funciona$|envios-y-garantia$|sobre-nosotros$|privacidad$|preguntas-frecuentes$)/;

/** The Cache-Control a page response should carry, or null to leave the response as it is. */
export function edgeCacheControl(method: string, pathname: string, res: { status: number; headers: Headers }): string | null {
  if (PRIVATE.test(pathname)) {
    const cc = res.headers.get("Cache-Control") ?? "";
    return /no-store/i.test(cc) ? null : PRIVATE_CACHE;
  }
  if (method !== "GET" && method !== "HEAD") return null;
  if (res.status !== 200 || res.headers.has("Set-Cookie")) return null;
  if (!(res.headers.get("Content-Type") ?? "").startsWith("text/html")) return null;
  return PUBLIC.test(pathname) ? PAGE_CACHE : null;
}
