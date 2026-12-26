// POST /api/capi: the server copy of a browser Pixel event (src/lib/tracking.ts), same event_id, so Meta counts it
// once. Only the events in CAPI_EVENTS (never Lead or Purchase: those come from POST /api/order). Adds the visitor's IP,
// browser and Meta cookies, then forwards to Meta. Answers {ok:true, events_received} or {ok:false, status}.
import { env } from "cloudflare:workers";
import { fail, isJson, json, readCapped, sameOrigin } from "@/lib/server/http";
import { capiUnderLimit } from "@/lib/server/guards";
import { buildBrowserEvent, sendEvent } from "@/lib/server/capi";

const MAX_BODY = 4 * 1024;
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, "origin");
  if (!isJson(request)) return fail(415, "json only");

  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  if (!(await capiUnderLimit(env.DB, ip, env.RATE_SALT))) return fail(429, "slow down");

  const body = await readCapped(request, MAX_BODY);
  if (body === null) return fail(400, "too large");

  let event;
  try {
    event = buildBrowserEvent(JSON.parse(body), request);
  } catch {
    return fail(400, "bad json");
  }
  if (!event) return fail(400, "bad event");

  const result = await sendEvent(env, event);
  if (result.ok) return json(result);
  console.warn(`capi ${event.event_name} failed status=${result.status}`);
  return json(result, result.status === 503 || result.status === 504 ? result.status : 502);
}

export function GET() {
  return fail(405, "method");
}
