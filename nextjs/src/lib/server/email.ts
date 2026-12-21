// Order emails through Resend's HTTP API (no SDK). Sent from waitUntil after the order is saved:
// one to the customer (only if they gave an email) and one internal copy to ORDER_EMAIL_TO.
// FAIL SOFT: a missing key or address, a Resend error or a throw only logs one line. Nothing here
// can change the order answer. Never logs the key, the addresses or the email body.
import type { CleanOrder } from "./validate.ts";
import { lensSummary, rxLines, rxModeText } from "../store.ts";

export interface EmailEnv { RESEND_API_KEY?: string; ORDER_EMAIL_FROM?: string; ORDER_EMAIL_TO?: string }
export interface OutEmail { from: string; to: string[]; subject: string; html: string; text: string; reply_to?: string }

export const RESEND_URL = "https://api.resend.com/emails";
export const DELIVERY = "1 a 3 semanas (7 a 21 días)";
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
    `<!doctype html><html lang="es"><body style="margin:0;background:#F5F5F7;font-family:Arial,Helvetica,sans-serif;color:#1D1D1F">` +
    `<div style="max-width:560px;margin:0 auto;padding:28px 22px;background:#ffffff">` +
    `<h1 style="font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:24px;margin:0 0 16px;color:#1D1D1F">${esc(title)}</h1>` +
    intro.map(p).join("") +
    `<ul style="padding-left:18px;margin:16px 0">${lines.map((l) => `<li style="margin:0 0 8px">${esc(l)}</li>`).join("")}</ul>` +
    after.map(p).join("") +
    `<p style="margin:24px 0 0;color:#5B6472;font-size:13px">Lentes Pura Vida · Costa Rica · WhatsApp ${esc(WHATSAPP_DISPLAY)}</p>` +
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
 * Customer email "Recibimos su pedido" (branded, Dec 16, 2026; palette Dec 18): subtle and calm. Cool gray
 * #F5F5F7 page, white card, small logo, dark neutral text, a thin green accent. Table based, 600px max, inline styles only, so it holds up
 * in Gmail, Apple Mail and Outlook. With images blocked the alt text and the brand name still read.
 */
export const EMAIL_LOGO_URL = "https://lentespuravida.com/email/logo-email.png";

export function customerEmail(order: CleanOrder): { subject: string; html: string; text: string } {
  const first = order.name.split(/\s+/)[0];
  const address = [order.address_line, order.district, order.canton, order.province].filter(Boolean).join(", ");
  const waDigits = "50685867060";
  const waLink = `https://wa.me/${waDigits}?text=${encodeURIComponent("Hola, tengo una consulta sobre mi pedido " + order.ref + ".")}`;
  const site = "https://lentespuravida.com";
  const pairs = order.items.map((i) => {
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
    "Coordinamos la entrega con usted por WhatsApp.",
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
    "",
    `lentespuravida.com`,
  ].join("\n");

  const F = "font-family:'Figtree',Arial,Helvetica,sans-serif;";
  const ink = "color:#1D1D1F;";
  const muted = "color:#5B6472;";
  const label = `${F}font-size:12px;line-height:16px;letter-spacing:1.2px;color:#06633C;font-weight:600;`;
  const td = (pad: string, inner: string, extra = "") =>
    `<tr><td class="px" style="padding:${pad};background-color:#FFFFFF;${extra}">${inner}</td></tr>`;

  const pairRows = pairs.map((p) =>
    `<tr><td style="padding:14px 0;border-bottom:1px solid #E5E7EB;${F}font-size:15px;line-height:22px;${ink}">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>` +
    `<td valign="top" style="${F}font-size:16px;line-height:22px;font-weight:600;${ink}">${esc(p.title)}</td>` +
    `<td valign="top" align="right" style="${F}font-size:15px;line-height:22px;white-space:nowrap;padding-left:12px;${ink}">${esc(p.price)}</td>` +
    `</tr></table>` +
    `<div style="${muted}">${esc(p.detail)}</div><div style="${muted}">${esc(p.rx)}</div></td></tr>`,
  ).join("");

  const html =
    `<!doctype html><html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">` +
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">` +
    `<title>${esc(subject)}</title>` +
    `<!--[if mso]><style>table,td,div,p,a{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->` +
    `<style>@media only screen and (max-width:620px){.px{padding-left:22px !important;padding-right:22px !important;}.outer{padding:16px 8px !important;}}</style>` +
    `</head>` +
    `<body style="margin:0;padding:0;background-color:#F5F5F7;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">` +
    `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Su número de pedido es ${esc(order.ref)}. Guarde este número para cualquier consulta.</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F5F5F7" style="background-color:#F5F5F7;"><tr><td class="outer" align="center" style="padding:32px 12px;">` +
    `<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;margin:0 auto;">` +
    // Logo
    `<tr><td class="px" align="center" bgcolor="#FFFFFF" style="background-color:#FFFFFF;padding:32px 40px 24px;border-radius:12px 12px 0 0;">` +
    `<a href="${site}" style="text-decoration:none;${F}font-size:20px;font-weight:600;color:#06633C;">` +
    `<img src="${EMAIL_LOGO_URL}" width="150" height="48" alt="Lentes Pura Vida" style="display:block;width:150px;height:48px;border:0;outline:none;text-decoration:none;${F}font-size:20px;font-weight:600;color:#06633C;"></a></td></tr>` +
    // Green hairline
    `<tr><td bgcolor="#FFFFFF" style="background-color:#FFFFFF;padding:0 40px;" class="px"><div style="height:2px;line-height:2px;font-size:0;background-color:#06633C;">&nbsp;</div></td></tr>` +
    td("32px 40px 0", `<p style="margin:0;${F}font-size:16px;line-height:25px;${ink}">Hola, ${esc(first)}. Gracias por su pedido.</p>`) +
    // Order number
    `<tr><td class="px" bgcolor="#FFFFFF" style="background-color:#FFFFFF;padding:24px 40px 0;">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F5F5F7" style="background-color:#F5F5F7;border-radius:10px;"><tr><td align="center" style="padding:20px 16px;">` +
    `<div style="${F}font-size:14px;line-height:20px;${muted}">Su número de pedido</div>` +
    `<div style="${F}font-size:32px;line-height:40px;font-weight:700;letter-spacing:2px;color:#06633C;padding:4px 0;">${esc(order.ref)}</div>` +
    `<div style="${F}font-size:14px;line-height:20px;${ink}">Guarde este número para cualquier consulta.</div>` +
    `</td></tr></table></td></tr>` +
    // Pairs
    `<tr><td class="px" bgcolor="#FFFFFF" style="background-color:#FFFFFF;padding:32px 40px 0;"><div style="${label}">Sus lentes</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:4px;">${pairRows}` +
    `<tr><td style="padding:14px 0 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>` +
    `<td style="${F}font-size:15px;line-height:22px;font-weight:600;${ink}">Subtotal sin graduación</td>` +
    `<td align="right" style="${F}font-size:15px;line-height:22px;font-weight:600;${ink}">${esc(usd(order.frame_subtotal))}</td>` +
    `</tr></table></td></tr></table></td></tr>` +
    // Address
    `<tr><td class="px" bgcolor="#FFFFFF" style="background-color:#FFFFFF;padding:30px 40px 0;"><div style="${label}">Envío a</div>` +
    `<p style="margin:6px 0 0;${F}font-size:15px;line-height:23px;${ink}">${esc(address)}</p>` +
    `<p style="margin:2px 0 0;${F}font-size:15px;line-height:23px;${muted}">Pago: ${esc(order.payment)}, después de la cotización</p></td></tr>` +
    // Next
    `<tr><td class="px" bgcolor="#FFFFFF" style="background-color:#FFFFFF;padding:30px 40px 0;"><div style="${label}">Qué sigue</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;">` +
    next.map((t, n) =>
      `<tr><td valign="top" width="26" style="padding:0 0 10px;${F}font-size:15px;line-height:23px;font-weight:600;color:#06633C;">${n + 1}.</td>` +
      `<td valign="top" style="padding:0 0 10px;${F}font-size:15px;line-height:23px;${ink}">${esc(t)}</td></tr>`,
    ).join("") +
    `</table></td></tr>` +
    // Sign off
    `<tr><td class="px" bgcolor="#FFFFFF" style="background-color:#FFFFFF;padding:22px 40px 36px;border-radius:0 0 12px 12px;">` +
    `<p style="margin:0;${F}font-size:15px;line-height:23px;${ink}">Saludos,<br>Lentes Pura Vida</p></td></tr>` +
    // Footer
    `<tr><td align="center" style="padding:22px 24px 8px;${F}font-size:13px;line-height:20px;${muted}">` +
    `¿Preguntas? Escríbanos por WhatsApp al <a href="${esc(waLink)}" style="color:#06633C;text-decoration:underline;">${esc(WHATSAPP_DISPLAY)}</a> con su número de pedido.<br>` +
    `<a href="${site}" style="color:#5B6472;text-decoration:underline;">lentespuravida.com</a> · Costa Rica</td></tr>` +
    `</table>` +
    `<!--[if mso]></td></tr></table><![endif]-->` +
    `</td></tr></table></body></html>`;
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
