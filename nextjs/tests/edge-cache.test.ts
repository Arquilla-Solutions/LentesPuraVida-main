// Edge cache policy by path (src/lib/edge-cache.ts, worker.ts): catalog, frame and content pages cache at the edge
// even on a vinext cache MISS; cart, checkout, thank-you, API, admin and the PostHog proxy never do. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { PAGE_CACHE, PRIVATE_CACHE, edgeCacheControl } from "../src/lib/edge-cache.ts";

const html = (cc: string, status = 200, extra: Record<string, string> = {}) => ({ status, headers: new Headers({ "Content-Type": "text/html; charset=utf-8", "Cache-Control": cc, ...extra }) });
const MISS = "no-store, must-revalidate";
const HIT = "s-maxage=31536000, stale-while-revalidate";

test("catalog and frame pages: public edge cache on a MISS and on a HIT", () => {
  assert.equal(PAGE_CACHE, "public, s-maxage=3600, stale-while-revalidate=86400");
  for (const p of ["/lentes", "/lentes/mujer", "/lentes/hombre", "/lentes/unisex", "/lentes/bandon", "/lentes/forma/redondos", "/lentes/ninos", "/catalogo"]) {
    assert.equal(edgeCacheControl("GET", p, html(MISS)), PAGE_CACHE, p);
    assert.equal(edgeCacheControl("GET", p, html(HIT)), PAGE_CACHE, p);
    assert.equal(edgeCacheControl("HEAD", p, html(MISS)), PAGE_CACHE, p);
  }
  for (const p of ["/", "/guias/materiales", "/lentes-y-tratamientos/alto-indice", "/como-funciona", "/envios-y-garantia", "/preguntas-frecuentes", "/privacidad", "/sobre-nosotros"]) {
    assert.equal(edgeCacheControl("GET", p, html(MISS)), PAGE_CACHE, p);
  }
});

test("cart, checkout, thank-you, API, admin and the proxy are never stored", () => {
  for (const p of ["/carrito", "/checkout", "/pedido-recibido", "/admin", "/admin/orders", "/api/order", "/pv-data/e/"]) {
    assert.equal(edgeCacheControl("GET", p, html(HIT)), PRIVATE_CACHE, `${p} on a HIT`);
    // Already no-store (the API, the admin board, checkout): left as it is.
    assert.equal(edgeCacheControl("GET", p, html("no-store")), null, p);
  }
});

test("only clean 200 HTML GETs are cached", () => {
  assert.equal(edgeCacheControl("POST", "/lentes", html(MISS)), null);
  assert.equal(edgeCacheControl("GET", "/lentes/nada", html(MISS, 404)), null);
  assert.equal(edgeCacheControl("GET", "/lentes/", html(MISS, 308)), null);
  assert.equal(edgeCacheControl("GET", "/lentes", html(MISS, 200, { "Set-Cookie": "a=b" })), null);
  assert.equal(edgeCacheControl("GET", "/lentes", { status: 200, headers: new Headers({ "Content-Type": "text/x-component", "Cache-Control": MISS }) }), null);
  assert.equal(edgeCacheControl("GET", "/sitemap.xml", { status: 200, headers: new Headers({ "Content-Type": "application/xml" }) }), null);
  assert.equal(edgeCacheControl("GET", "/otra-cosa", html(MISS)), null);
});
