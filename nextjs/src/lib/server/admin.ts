// The one admin gate for the Next.js app. Middleware calls it for /admin and /api/admin, and every
// admin route calls it again (deny by default, same as ../functions/admin/_middleware.ts).
import { env } from "cloudflare:workers";
import { adminIdentity } from "./access.ts";
import { harden } from "./http.ts";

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
