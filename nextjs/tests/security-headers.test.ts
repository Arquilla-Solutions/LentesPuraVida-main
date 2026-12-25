// Security sweep 2026-12-10: headers worker.ts stamps on every answer, and the API helpers. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { PAGE_CSP, withSecurityHeaders } from "../src/lib/security-headers.ts";
import { fail, readCapped, sameOrigin } from "../src/lib/server/http.ts";

test("a page gets HSTS, nosniff, frame denial, the page CSP and strict-origin-when-cross-origin", async () => {
  const out = withSecurityHeaders(new Response("<h1>hola</h1>", { headers: { "Content-Type": "text/html" } }));
  assert.equal(out.headers.get("Strict-Transport-Security"), "max-age=31536000; includeSubDomains");
  assert.equal(out.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(out.headers.get("X-Frame-Options"), "DENY");
  assert.equal(out.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.equal(out.headers.get("Content-Security-Policy"), PAGE_CSP);
  assert.match(out.headers.get("Permissions-Policy")!, /camera=\(\), microphone=\(\), geolocation=\(\)/);
  assert.equal(await out.text(), "<h1>hola</h1>");
});

test("API answers keep their own stricter CSP and no-referrer, and still get HSTS", () => {
  const out = withSecurityHeaders(fail(403, "origin"));
  assert.match(out.headers.get("Content-Security-Policy")!, /^default-src 'none'/);
  assert.equal(out.headers.get("Referrer-Policy"), "no-referrer");
  assert.equal(out.headers.get("Strict-Transport-Security"), "max-age=31536000; includeSubDomains");
  assert.equal(out.status, 403);
});

test("immutable responses (asset fetches) are copied, status and redirects kept", () => {
  const out = withSecurityHeaders(Response.redirect("https://lentespuravida.com/lentes", 302));
  assert.equal(out.status, 302);
  assert.equal(out.headers.get("Location"), "https://lentespuravida.com/lentes");
  assert.ok(out.headers.get("Content-Security-Policy"));
});

test("page CSP: only the hosts the store needs, nothing embeds it, no plugins, no base tag tricks", () => {
  for (const must of ["default-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'none'", "form-action 'self'",
    "frame-src https://challenges.cloudflare.com", "img-src 'self' data: blob: https://www.facebook.com"]) assert.ok(PAGE_CSP.includes(must), must);
  const hosts = new Set(PAGE_CSP.match(/https:\/\/[^\s;]+/g));
  assert.deepEqual([...hosts].sort(), ["https://challenges.cloudflare.com", "https://cloudflareinsights.com", "https://connect.facebook.net", "https://static.cloudflareinsights.com", "https://www.facebook.com"]);
  assert.ok(!/\*|unsafe-eval|http:/.test(PAGE_CSP));
});

const stream = (chunks: number[]) => new Request("https://lentespuravida.com/api/order", {
  method: "POST",
  body: new ReadableStream({ start(c) { for (const n of chunks) c.enqueue(new Uint8Array(n).fill(97)); c.close(); } }),
  // @ts-expect-error Node needs this for a streamed body
  duplex: "half",
});

test("body cap holds on a streamed body with no Content-Length", async () => {
  assert.equal(await readCapped(stream([8000, 8000, 8000]), 16 * 1024), null);
  assert.equal((await readCapped(stream([8000, 8000]), 16 * 1024))?.length, 16000);
});
test("body cap trusts a too-big Content-Length without reading", async () => {
  const r = new Request("https://lentespuravida.com/api/order", { method: "POST", body: "{}", headers: { "Content-Length": "999999" } });
  assert.equal(await readCapped(r, 16 * 1024), null);
});
test("invalid UTF-8 is refused", async () => {
  const r = new Request("https://lentespuravida.com/api/order", { method: "POST", body: new Uint8Array([0x7b, 0xff, 0xfe, 0x7d]) });
  assert.equal(await readCapped(r, 16 * 1024), null);
});

test("same-origin: only our own origin, never cross-site", () => {
  const req = (h: Record<string, string>) => new Request("https://lentespuravida.com/api/order", { method: "POST", headers: h });
  assert.equal(sameOrigin(req({ Origin: "https://lentespuravida.com", "Sec-Fetch-Site": "same-origin" })), true);
  assert.equal(sameOrigin(req({ Origin: "https://lentespuravida.com" })), true);
  assert.equal(sameOrigin(req({})), false);
  assert.equal(sameOrigin(req({ Origin: "null" })), false);
  assert.equal(sameOrigin(req({ Origin: "https://evil.com" })), false);
  assert.equal(sameOrigin(req({ Origin: "https://lentespuravida.com.evil.com" })), false);
  assert.equal(sameOrigin(req({ Origin: "https://www.lentespuravida.com" })), false);
  assert.equal(sameOrigin(req({ Origin: "https://lentespuravida.com", "Sec-Fetch-Site": "cross-site" })), false);
  assert.equal(sameOrigin(req({ Origin: "https://lentespuravida.com", "Sec-Fetch-Site": "same-site" })), false);
});
