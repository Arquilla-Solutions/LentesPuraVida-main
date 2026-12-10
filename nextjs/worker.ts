// Worker entry: vinext's own handler, plus the security headers on every answer (pages, prerendered pages,
// API, admin, 404s, redirects). next.config headers() cannot do this: vinext drops them on prerendered pages.
import vinext from "vinext/server/fetch-handler";
import { withSecurityHeaders } from "./src/lib/security-headers.ts";

export * from "vinext/server/fetch-handler";

type Fetch = (request: Request, env: unknown, ctx: unknown) => Promise<Response>;
const inner = vinext as unknown as { fetch: Fetch };

export default {
  ...vinext,
  async fetch(request: Request, env: unknown, ctx: unknown): Promise<Response> {
    return withSecurityHeaders(await inner.fetch(request, env, ctx));
  },
};
