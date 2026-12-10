// GET /api/admin/orders/:id    the whole order (pairs, prescription, history)
// PATCH /api/admin/orders/:id  change stage or edit fields; every change is written to history.
// Port of ../functions/api/admin/orders/[id].ts.
import { env } from "cloudflare:workers";
import { guardAdminApi } from "@/lib/server/admin";
import { fail, harden, json, readCapped } from "@/lib/server/http";
import { Invalid, validatePatch } from "@/lib/server/validate";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

const idOf = (s: string) => (/^\d{1,9}$/.test(s) ? Number(s) : null);

async function load(id: number) {
  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first<Record<string, any>>();
  if (!order) return null;
  const [items, events] = await env.DB.batch([
    env.DB.prepare("SELECT slug, frame, color, lens, extras_json, qty, frame_price, rx_override_json FROM order_items WHERE order_id = ? ORDER BY position").bind(id),
    env.DB.prepare("SELECT at, kind, from_status, to_status, actor, detail FROM order_events WHERE order_id = ? ORDER BY at, id").bind(id),
  ]);
  order.rx = order.rx_json ? JSON.parse(order.rx_json) : null;
  delete order.rx_json;
  order.items = (items.results as any[]).map(({ extras_json, rx_override_json, ...i }) => ({
    ...i, extras: JSON.parse(extras_json), rx_override: rx_override_json ? JSON.parse(rx_override_json) : null,
  }));
  order.events = events.results;
  return order;
}

export async function GET(request: Request, { params }: Params) {
  const gate = await guardAdminApi(request);
  if (gate instanceof Response) return gate;
  const id = idOf((await params).id);
  const order = id && (await load(id));
  return harden(order ? json({ ok: true, order }) : fail(404, "not found"));
}

const LABEL: Record<string, string> = {
  name: "nombre", whatsapp: "WhatsApp", province: "provincia", canton: "cantón", district: "distrito",
  address_line: "señas", postal_code: "código postal", quoted_total: "total cotizado", frame_cost: "costo de los lentes sin graduación",
  lens_cost: "costo de la graduación", notes: "notas", ebd_order_number: "número de pedido EyeBuyDirect", tracking: "número de guía",
};

export async function PATCH(request: Request, { params }: Params) {
  const gate = await guardAdminApi(request);
  if (gate instanceof Response) return gate;
  const id = idOf((await params).id);
  if (!id) return fail(404, "not found");
  const body = await readCapped(request, 16 * 1024);
  if (body === null) return fail(400, "too large");
  let patch;
  try { patch = validatePatch(JSON.parse(body)); } catch (e) { return fail(400, e instanceof Invalid ? e.message : "bad json"); }

  const before = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first<Record<string, any>>();
  if (!before) return fail(404, "not found");
  const changed = Object.keys(patch).filter((k) => before[k] !== patch[k]);
  if (!changed.length) return harden(json({ ok: true, order: await load(id) }));

  const now = new Date().toISOString();
  const sets = changed.map((k) => `${k} = ?`); // keys come from the validator's fixed list only
  const vals = changed.map((k) => patch[k]);
  if (changed.includes("status")) sets.push("status_at = ?"), vals.push(now);
  const stmts = [env.DB.prepare(`UPDATE orders SET ${sets.join(", ")}, updated_at = ? WHERE id = ?`).bind(...vals, now, id)];
  if (changed.includes("status")) {
    stmts.push(env.DB.prepare("INSERT INTO order_events (order_id, at, kind, from_status, to_status, actor) VALUES (?, ?, 'status', ?, ?, ?)")
      .bind(id, now, before.status, patch.status, gate.email));
  }
  const edits = changed.filter((k) => k !== "status");
  if (edits.length) {
    stmts.push(env.DB.prepare("INSERT INTO order_events (order_id, at, kind, actor, detail) VALUES (?, ?, 'edit', ?, ?)")
      .bind(id, now, gate.email, `Cambió ${edits.map((k) => LABEL[k] ?? k).join(", ")}`));
  }
  await env.DB.batch(stmts);
  return harden(json({ ok: true, order: await load(id) }));
}
