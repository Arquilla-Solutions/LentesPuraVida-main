// POST /api/order. PHASE 1 SPIKE: proves the Worker env, the local D1 binding and the JSON body on vinext.
// It saves nothing. Phase 2 ports ../functions/api/order.ts here with the same contract (same request
// shape, same answers: 201 {ok, ref} new, 200 {ok, ref} repeat, {ok:false, error} on failure).
// The browser ignores this answer either way; WhatsApp opens regardless.
import { env } from "cloudflare:workers";
import { fail, isJson, json, readCapped, sameOrigin } from "@/lib/server/http";

const MAX_BODY = 16 * 1024;
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, "origin");
  if (!isJson(request)) return fail(415, "json only");
  if (!env.DB) return fail(503, "not configured");
  const body = await readCapped(request, MAX_BODY);
  if (body === null) return fail(400, "too large");
  let data: { ref?: unknown; items?: unknown[] };
  try {
    data = JSON.parse(body);
  } catch {
    return fail(400, "bad json");
  }
  const orders = await env.DB.prepare("SELECT COUNT(*) AS n FROM orders").first<{ n: number }>();
  const tables = await env.DB.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name <> 'd1_migrations' ORDER BY name",
  ).all<{ name: string }>();
  return json({
    ok: false,
    error: "phase1",
    spike: {
      ref: typeof data.ref === "string" ? data.ref.slice(0, 16) : null,
      items: Array.isArray(data.items) ? data.items.length : 0,
      db: { orders: orders?.n ?? 0, tables: tables.results.map((t) => String(t.name)) },
      env: { turnstileSecret: Boolean(env.TURNSTILE_SECRET), rateSalt: Boolean(env.RATE_SALT), capi: Boolean(env.META_CAPI_TOKEN) },
    },
  }, 501);
}

export function GET() {
  return fail(405, "method");
}
