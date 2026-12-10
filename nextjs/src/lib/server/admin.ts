// The one admin gate for the Next.js app. Middleware calls it for /admin and /api/admin, and every
// admin route calls it again (deny by default, same as ../functions/admin/_middleware.ts).
import { env } from "cloudflare:workers";
import { adminIdentity } from "./access.ts";
import { fail, harden, isJson, sameOrigin } from "./http.ts";

export const ADMIN_PATH = /^\/(admin|api\/admin)(\/|$)/i;

/** The verified admin email, or null. Never throws. */
export async function adminFor(request: Request): Promise<string | null> {
  try {
    return await adminIdentity(request, env);
  } catch {
    return null;
  }
}

export const denied = () =>
  harden(new Response("Acceso denegado.", { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } }));

/** Same rules as ../functions/api/admin/_middleware.ts: Access identity, GET/PATCH only, writes same-origin JSON. */
export async function guardAdminApi(request: Request): Promise<{ email: string } | Response> {
  const email = await adminFor(request);
  if (!email) return fail(403, "forbidden");
  if (!["GET", "PATCH"].includes(request.method)) return fail(405, "method");
  if (request.method !== "GET" && (!sameOrigin(request) || !isJson(request))) return fail(403, "same-origin json only");
  return { email };
}
