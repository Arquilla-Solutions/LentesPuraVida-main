// Worker entry: vinext's own handler, plus
// 1. /pv-data/*: the first-party PostHog proxy (src/lib/posthog-proxy.ts), answered before anything else runs.
// 2. Cache-Control by path on pages (src/lib/edge-cache.ts): static pages cache at the edge, cart/checkout never.
// 3. The security headers on every answer (pages, prerendered pages, API, admin, 404s, redirects).
//    next.config headers() cannot do this: vinext drops them on prerendered pages.
import vinext from "vinext/server/fetch-handler";
import { edgeCacheControl } from "./src/lib/edge-cache.ts";
import { handlePostHogProxy } from "./src/lib/posthog-proxy.ts";
import { withSecurityHeaders } from "./src/lib/security-headers.ts";

export * from "vinext/server/fetch-handler";

type Fetch = (request: Request, env: unknown, ctx: unknown) => Promise<Response>;
const inner = vinext as unknown as { fetch: Fetch };

export default {
  ...vinext,
  async fetch(request: Request, env: unknown, ctx: unknown): Promise<Response> {
    const proxied = await handlePostHogProxy(request);
    if (proxied) return proxied;
    const res = await inner.fetch(request, env, ctx);
    const cache = edgeCacheControl(request.method, new URL(request.url).pathname, res);
    if (!cache || res.status === 101) return withSecurityHeaders(res);
    const out = new Response(res.body, res);
    out.headers.set("Cache-Control", cache);
    return withSecurityHeaders(out);
  },
};
