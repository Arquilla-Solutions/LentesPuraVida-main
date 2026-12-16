// Order emails through Resend's HTTP API (no SDK). Sent from waitUntil after the order is saved:
// one to the customer (only if they gave an email) and one internal copy to ORDER_EMAIL_TO.
// FAIL SOFT: a missing key or address, a Resend error or a throw only logs one line. Nothing here
// can change the order answer. Never logs the key, the addresses or the email body.
import type { CleanOrder } from "./validate.ts";
import { lensSummary, rxLines, rxModeText } from "../store.ts";

export interface EmailEnv { RESEND_API_KEY?: string; ORDER_EMAIL_FROM?: string; ORDER_EMAIL_TO?: string }
export interface OutEmail { from: string; to: string[]; subject: string; html: string; text: string; reply_to?: string }

export const RESEND_URL = "https://api.resend.com/emails";
export const DELIVERY = "2 a 3 semanas";
const WHATSAPP_DISPLAY = "+506 8586 7060";
const TIMEOUT_MS = 5000;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const usd = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** The receta of one pair, in one line: the typed values, or how it arrives. */
export function pairRxText(i: CleanOrder["items"][number], order: Pick<CleanOrder, "prescription" | "rx">): string {
  const r = i.rx_override ?? { prescription: order.prescription, rx: order.rx, for: "" };
  const who = r.for ? ` (para ${r.for})` : "";
  if (i.lens !== "sinreceta" && r.prescription === "typed" && r.rx) {
    const idx = "lens_index" in r && r.lens_index ? `. Índice recomendado ${r.lens_index}` : "";
    return `Receta${who}: ${rxLines(r.rx).join(" · ")}${idx}`;
  }
  return `Receta${who}: ${rxModeText(r.prescription, i.lens)}`;
}

/** One line per pair: frame, color, lens choices, receta, frame price. */
export function pairLines(order: CleanOrder): string[] {
  return order.items.map((i, n) => {
    const qty = i.qty > 1 ? ` (${i.qty} pares, ${usd(i.frame_price)} c/u)` : "";
    return `${n + 1}. Lentes ${i.frame}, color ${i.color}. ${lensSummary(i.lens, i.extras)}. ${pairRxText(i, order)}. Sin graduación: ${usd(i.frame_price * i.qty)}${qty}`;
  });
}

function render(title: string, intro: string[], lines: string[], after: string[]) {
  const text = [title, "", ...intro, "", ...lines, "", ...after].join("\n");
  const p = (t: string) => `<p style="margin:0 0 12px">${esc(t)}</p>`;
  const html =
    `<!doctype html><html lang="es"><body style="margin:0;background:#f7f3ec;font-family:Arial,Helvetica,sans-serif;color:#13162a">` +
    `<div style="max-width:560px;margin:0 auto;padding:28px 22px;background:#ffffff">` +
    `<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:24px;margin:0 0 16px">${esc(title)}</h1>` +
    intro.map(p).join("") +
    `<ul style="padding-left:18px;margin:16px 0">${lines.map((l) => `<li style="margin:0 0 8px">${esc(l)}</li>`).join("")}</ul>` +
    after.map(p).join("") +
    `<p style="margin:24px 0 0;color:#4f5263;font-size:13px">Lentes Pura Vida · Costa Rica · WhatsApp ${esc(WHATSAPP_DISPLAY)}</p>` +
    `</div></body></html>`;
  return { html, text };
}

/** The emails for one saved order. Pure, so the tests can check every word. */
export function buildOrderEmails(order: CleanOrder, env: EmailEnv): OutEmail[] {
  const from = (env.ORDER_EMAIL_FROM ?? "").trim();
  if (!from) return [];
  const out: OutEmail[] = [];
  const lines = pairLines(order);
  const subtotal = `Subtotal sin graduación: ${usd(order.frame_subtotal)}.`;
  if (order.email) {
    out.push({ from, ...customerEmail(order), to: [order.email], reply_to: replyTo(env) });
  }
  const internal = (env.ORDER_EMAIL_TO ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (internal.length) {
    const { html, text } = render(
      `Pedido nuevo ${order.ref}`,
      [
        `${order.name} · WhatsApp ${order.whatsapp}${order.email ? ` · ${order.email}` : ""}`,
        `Envío a ${[order.address_line, order.district, order.canton, order.province].filter(Boolean).join(", ")}. Pago: ${order.payment}.`,
      ],
      lines,
      [subtotal, "Cotizar el total por WhatsApp. Detalle completo, con la receta para copiar, en el tablero /admin."],
    );
    out.push({ from, to: internal, subject: `Pedido nuevo ${order.ref} (${order.items.reduce((n, i) => n + i.qty, 0)} pares)`, html, text, ...(order.email ? { reply_to: order.email } : {}) });
  }
  return out;
}


/** Reply-To for the customer email: the first internal inbox in ORDER_EMAIL_TO (an inbox we actually read). */
function replyTo(env: EmailEnv): string | undefined {
  return (env.ORDER_EMAIL_TO ?? "").split(",").map((x) => x.trim()).filter(Boolean)[0];
}

/**
 * Customer email "Recibimos su pedido" (redesigned 2026-12-16): a simple, personal, one column receipt.
 * Wordmark as text (no images), the order number big, the pairs, the address, what happens next.
 * No banners, promos or discounts, so it reads like a personal message and lands in Primary.
 */
export function customerEmail(order: CleanOrder): { subject: string; html: string; text: string } {
  const first = order.name.split(/\s+/)[0];
  const address = [order.address_line, order.district, order.canton, order.province].filter(Boolean).join(", ");
  const waDigits = "50685867060";
  const waLink = `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hola, tengo una consulta sobre mi pedido ${order.ref}.`)}`;
  const pairs = order.items.map((i, n) => {
    const qty = i.qty > 1 ? ` (${i.qty} pares)` : "";
    return {
      title: `Lentes ${i.frame}${qty}`,
      detail: `Color ${i.color} · ${lensSummary(i.lens, i.extras)}`,
      rx: pairRxText(i, order),
      price: `${usd(i.frame_price * i.qty)} sin graduación`,
    };
  });
  const next = [
    "Una persona revisa su pedido y le escribe por WhatsApp con el precio final antes de cobrar. Antes de eso no se cobra nada.",
    "Cuando esté de acuerdo, paga por SINPE Móvil o transferencia bancaria.",
    `Pedimos sus lentes con su receta exacta. Llegan en ${DELIVERY}.`,
    "Le avisamos cuando esté en camino.",
  ];
  const subject = `Recibimos su pedido ${order.ref}`;

  const text = [
    "Lentes Pura Vida",
    "",
    `Hola, ${first}. Gracias por su pedido.`,
    "",
    `Su número de pedido: ${order.ref}`,
    "Guarde este número para cualquier consulta.",
    "",
    "Sus lentes:",
    ...pairs.map((p, n) => `${n + 1}. ${p.title}\n   ${p.detail}\n   ${p.rx}\n   ${p.price}`),
    "",
    `Subtotal sin graduación: ${usd(order.frame_subtotal)}`,
    "",
    `Envío a: ${address}`,
    `Pago: ${order.payment}, después de la cotización`,
    "",
    "Qué sigue:",
    ...next.map((t, n) => `${n + 1}. ${t}`),
    "",
    `¿Preguntas? Escríbanos por WhatsApp al ${WHATSAPP_DISPLAY} con su número de pedido: ${waLink}`,
    "",
    "Saludos,",
    "Lentes Pura Vida",
  ].join("\n");

  // Plain, letter-style HTML: default fonts, no tables, cards, colors or images, so Gmail reads it
  // like a personal message (the styled receipt version landed in Updates on Dec 16).
  const br = "<br>";
  const html =
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>` +
    `<body style="margin:0;padding:16px">` +
    `<div style="max-width:560px">` +
    `<p><strong>Lentes Pura Vida</strong></p>` +
    `<p>Hola, ${esc(first)}. Gracias por su pedido.</p>` +
    `<p>Su número de pedido es <strong style="font-size:22px">${esc(order.ref)}</strong>.<br>Guarde este número para cualquier consulta.</p>` +
    `<p><strong>Sus lentes</strong><br>` +
    pairs.map((q) => `<strong>${esc(q.title)}</strong><br>${esc(q.detail)}<br>${esc(q.rx)}<br>${esc(q.price)}`).join("<br><br>") +
    `<br><br><strong>Subtotal sin graduación: ${esc(usd(order.frame_subtotal))}</strong></p>` +
    `<p><strong>Envío a</strong><br>${esc(address)}<br>Pago: ${esc(order.payment)}, después de la cotización</p>` +
    `<p><strong>Qué sigue</strong><br>` + next.map((t, n) => `${n + 1}. ${esc(t)}`).join(br) + `</p>` +
    `<p>¿Preguntas? Escríbanos por WhatsApp al <a href="${esc(waLink)}">${esc(WHATSAPP_DISPLAY)}</a> con su número de pedido.</p>` +
    `<p>Saludos,<br>Lentes Pura Vida</p>` +
    `</div></body></html>`;
  return { subject, html, text };
}

/** Sends the order emails. Resolves either way; never throws. */
export async function sendOrderEmails(env: EmailEnv, order: CleanOrder, fetchImpl: typeof fetch = fetch, timeoutMs = TIMEOUT_MS): Promise<void> {
  try {
    const key = (env.RESEND_API_KEY ?? "").trim();
    const emails = buildOrderEmails(order, env);
    if (!key || !emails.length) {
      console.warn(`order email skipped ref=${order.ref} reason=${!key ? "no RESEND_API_KEY" : "no sender or recipients"}`);
      return;
    }
    for (const email of emails) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), timeoutMs);
      const kind = email.to.includes(order.email) ? "customer" : "internal";
      try {
        const res = await fetchImpl(RESEND_URL, {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify(email),
          signal: ctl.signal,
        });
        if (res.ok) console.log(`order email sent ref=${order.ref} kind=${kind}`);
        else console.warn(`order email failed ref=${order.ref} kind=${kind} status=${res.status}`);
      } catch {
        console.warn(`order email failed ref=${order.ref} kind=${kind} status=${ctl.signal.aborted ? "timeout" : "error"}`);
      } finally {
        clearTimeout(timer);
      }
    }
  } catch {
    console.warn(`order email failed ref=${order.ref} status=error`);
  }
}
