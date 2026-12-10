// GET /api/admin/orders: every order as a card (newest first, up to 1000). Port of ../functions/api/admin/orders/index.ts.
import { env } from "cloudflare:workers";
import { guardAdminApi } from "@/lib/server/admin";
import { harden, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const gate = await guardAdminApi(request);
  if (gate instanceof Response) return gate;
  const { results } = await env.DB.prepare(
    `SELECT o.id, o.ref, o.created_at, o.status, o.status_at, o.name, o.whatsapp, o.email, o.province, o.canton,
            o.prescription, o.quoted_total, o.ebd_order_number,
            COALESCE((SELECT SUM(qty) FROM order_items i WHERE i.order_id = o.id), 0) AS pairs
       FROM orders o ORDER BY o.created_at DESC LIMIT 1000`,
  ).all();
  return harden(json({ ok: true, orders: results }));
}
