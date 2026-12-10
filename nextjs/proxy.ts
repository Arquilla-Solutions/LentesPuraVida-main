// proxy.ts (Next 16 name for middleware.ts). Runs before every request (except static files). Two jobs:
// 1. /admin and /api/admin: Cloudflare Access guards the door; this checks the Access JWT again in code
//    (signature, exp, aud, iss, email allowlist). Deny by default. The routes check again themselves.
// 2. Paths that only look different (/%61dmin, //admin, /ADMIN) are normalized before the check, so a
//    path trick cannot skip it (the Astro board had exactly this bug, fixed 2026-11-20).
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_PATH, adminFor, denied } from "@/lib/server/admin";

function normalizedPath(raw: string): string {
  let p = raw;
  try {
    for (let i = 0; i < 3 && /%/.test(p); i++) p = decodeURIComponent(p);
  } catch {
    return "/__bad__";
  }
  return p.replace(/\\/g, "/").replace(/\/{2,}/g, "/").toLowerCase();
}

export async function proxy(request: NextRequest) {
  const path = normalizedPath(new URL(request.url).pathname);
  if (path === "/__bad__") return new NextResponse("Solicitud no válida.", { status: 400 });
  if (ADMIN_PATH.test(path)) {
    if (!(await adminFor(request))) return denied();
  }
  return NextResponse.next();
}

export const config = {
  // Everything except build files and photos; the admin check above decides what is guarded.
  matcher: ["/((?!_next/static|frames/|fonts/|assets/).*)"],
};
