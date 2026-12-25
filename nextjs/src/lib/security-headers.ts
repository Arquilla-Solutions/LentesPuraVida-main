// Security headers on every response the Worker makes (worker.ts calls withSecurityHeaders). Not in next.config
// headers(): vinext drops those on prerendered pages. Static files served straight by the asset store get theirs
// from public/_headers. /api and /admin answers already carry their own stricter CSP and no-referrer
// (src/lib/server/http.ts); those are kept as they are. See SECURITY_SWEEP.md for the reasoning.

/**
 * The page CSP. Only what the store loads: our own files, the Meta Pixel (script from connect.facebook.net,
 * beacons to www.facebook.com), Cloudflare Web Analytics (beacon script Cloudflare adds to pages) and Turnstile on checkout (script + iframe from challenges.cloudflare.com).
 * script-src keeps 'unsafe-inline' because vinext writes the RSC payload as inline <script> tags into
 * prerendered (static) HTML, where a per-response nonce is impossible and the hashes change per page.
 * style-src keeps 'unsafe-inline' for React style attributes.
 */
export const PAGE_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://connect.facebook.net https://challenges.cloudflare.com https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.facebook.com", // blob: = the receta photo preview in the lens panel (a file the customer picks; never uploaded)
  "font-src 'self'",
  "connect-src 'self' https://www.facebook.com https://connect.facebook.net https://challenges.cloudflare.com https://cloudflareinsights.com",
  "frame-src https://challenges.cloudflare.com",
  "manifest-src 'self'",
  "worker-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** Always set. HSTS without preload: preload is Sebastian's call (hard to undo). */
export const ALWAYS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
};

/** Set only when the answer has none of its own (pages; the API and the board set stricter ones). */
export const DEFAULTS: Record<string, string> = {
  "Content-Security-Policy": PAGE_CSP,
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

/** Copy of `res` with the security headers. Never touches the body. */
export function withSecurityHeaders(res: Response): Response {
  if (res.status === 101) return res; // websocket upgrade: leave alone
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(ALWAYS)) out.headers.set(k, v);
  for (const [k, v] of Object.entries(DEFAULTS)) if (!out.headers.has(k)) out.headers.set(k, v);
  return out;
}
