// GET /api/admin/orders. PHASE 1 SPIKE of the board API: Access check (again, after the middleware),
// then a read from local D1. Phase 2 ports ../functions/api/admin/orders (list, detail, PATCH).
import { env } from "cloudflare:workers";
import { adminFor, denied } from "@/lib/server/admin";
import { json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const who = await adminFor(request);
  if (!who) return denied();
  const rows = await env.DB.prepare(
    "SELECT ref, created_at, status, name, frame_subtotal FROM orders ORDER BY created_at DESC LIMIT 50",
  ).all();
  return json({ ok: true, who, orders: rows.results });
}
