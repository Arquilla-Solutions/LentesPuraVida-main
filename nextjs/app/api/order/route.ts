// POST /api/order: the checkout saves the order here. Port of ../functions/api/order.ts with the same
// contract: same body, same answers (201 {ok, ref} new, 200 {ok, ref} repeat, {ok:false, error} + 4xx/5xx).
// Additive fields: optional `email`, `district` and `address_line` (columns that already existed for the board). After the save, in the background (`after()` from next/server,
// which vinext hands to the Worker's ctx.waitUntil): Meta CAPI Lead + Purchase (only with META_CAPI_TOKEN) and the
// Resend order emails (fail soft). Neither can change the answer.
import { env } from "cloudflare:workers";
import { after } from "next/server";
import { fail, isJson, json, readCapped, sameOrigin } from "@/lib/server/http";
import { sha256Hex, turnstileOk, underLimit } from "@/lib/server/guards";
import { Invalid, validateOrder } from "@/lib/server/validate";
import { buildLeadEvent, sendOrderEvents } from "@/lib/server/capi";
import { sendOrderEmails } from "@/lib/server/email";

const MAX_BODY = 16 * 1024;
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, "origin");
  if (!isJson(request)) return fail(415, "json only");
  if (!env.DB) return fail(503, "not configured");

  const body = await readCapped(request, MAX_BODY);
  if (body === null) return fail(400, "too large");

  // CF-Connecting-IP is set by Cloudflare on every request and cannot be faked from outside.
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  const ipKey = `order:${(await sha256Hex(`${env.RATE_SALT ?? "lpv"}|${ip}`)).slice(0, 32)}`;
  const perIp = Number(env.RATE_LIMIT_ORDERS) > 0 ? Number(env.RATE_LIMIT_ORDERS) : 8;
  if (!(await underLimit(env.DB, ipKey, perIp, 600))) return fail(429, "slow down");

  let order;
  try {
    order = validateOrder(JSON.parse(body));
  } catch (e) {
    return fail(400, e instanceof Invalid ? e.message : "bad json");
  }

  // Bot check before anything touches saved orders, so nobody can ask "does LPV-XXXXX exist?" without solving it.
  if (!(await turnstileOk(env.TURNSTILE_SECRET, order.turnstile, ip, new URL(request.url).hostname))) {
    return fail(403, "turnstile");
  }
  // Site-wide cap counts only checks that passed, so bots cannot use it up for real customers.
  if (!(await underLimit(env.DB, "order:all", 300, 3600))) return fail(429, "slow down");

  // Same code twice (double tap, retry) = one order. Same answer either way.
  const seen = await env.DB.prepare("SELECT 1 FROM orders WHERE ref = ?").bind(order.ref).first();
  if (seen) return json({ ok: true, ref: order.ref });

  const now = new Date().toISOString();
  const byRef = "(SELECT id FROM orders WHERE ref = ?)";
  const stmts = [
    env.DB.prepare(
      `INSERT INTO orders (ref, created_at, updated_at, status, status_at, name, whatsapp, email, province, canton,
         district, address_line, prescription, rx_json, payment_pref, frame_subtotal, page,
         utm_source, utm_medium, utm_campaign, utm_content, utm_term, fbclid, gclid, landing)
       VALUES (?, ?, ?, 'no_pagado', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      order.ref, now, now, now, order.name, order.whatsapp, order.email, order.province, order.canton,
      order.district, order.address_line,
      order.prescription, order.rx ? JSON.stringify(order.rx) : null, order.payment, order.frame_subtotal, order.page,
      order.utm.utm_source, order.utm.utm_medium, order.utm.utm_campaign, order.utm.utm_content, order.utm.utm_term,
      order.utm.fbclid, order.utm.gclid, order.utm.landing,
    ),
    ...order.items.map((i, n) =>
      env.DB.prepare(
        `INSERT INTO order_items (order_id, position, slug, frame, color, lens, extras_json, qty, frame_price, rx_override_json)
         VALUES (${byRef}, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(order.ref, n, i.slug, i.frame, i.color, i.lens, JSON.stringify(i.extras), i.qty, i.frame_price,
        i.rx_override ? JSON.stringify(i.rx_override) : null),
    ),
    env.DB.prepare(
      `INSERT INTO order_events (order_id, at, kind, to_status, actor, detail) VALUES (${byRef}, ?, 'created', 'no_pagado', 'web', 'Pedido desde la web')`,
    ).bind(order.ref, now),
  ];
  try {
    await env.DB.batch(stmts);
  } catch (e) {
    if (String(e).includes("UNIQUE")) return json({ ok: true, ref: order.ref }); // lost a race with its own twin
    return fail(500, "save failed");
  }

  // New order only, in the background. Never changes this answer.
  const saved = order;
  try {
    after(async () => {
      try {
        if (env.META_CAPI_TOKEN) await sendOrderEvents(env, await buildLeadEvent(saved, request));
      } catch {}
      await sendOrderEmails(env, saved);
    });
  } catch {}
  return json({ ok: true, ref: order.ref }, 201);
}

export function GET() {
  return fail(405, "method");
}
