"use client";
// /pedido-recibido: the order code, a WhatsApp button with the whole order already written (always there,
// even though WhatsApp also opened from the checkout tap), what happens next, and the summary.
import Link from "next/link";
import { useEffect, useState } from "react";
import { LAST_ORDER, describeExtras, describeLens, frameSubtotal, money, thumbOf, useMounted, type Order } from "@/lib/cart";
import { NEXT_STEPS } from "@/data/content";
import { MESSAGES, waHref } from "@/lib/whatsapp";
import { WaIcon } from "../Icons";
import { WHATSAPP_NUMBER } from "@/lib/site";

type Saved = { order: Order; message: string; waUrl: string; saved?: boolean };

export function Confirmation() {
  const mounted = useMounted();
  const [last, setLast] = useState<Saved | null>(null);
  const [noWa, setNoWa] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    try { setLast(JSON.parse(localStorage.getItem(LAST_ORDER) || "null")); } catch {}
    setNoWa(new URLSearchParams(location.search).get("wa") === "0");
  }, []);
  if (!mounted) return <div className="cart-wait" aria-busy="true" />;

  if (!last?.order) {
    return (
      <div className="done">
        <h1 className="done-title">No encontramos un pedido reciente</h1>
        <p className="lead">Si ya nos escribió por WhatsApp, le respondemos ahí. Si no, puede escribirnos ahora.</p>
        <a className="btn btn-primary btn-lg" href={waHref(MESSAGES.general)} target="_blank" rel="noopener"><WaIcon size={20} className="wa-on-dark" /> Escribirnos por WhatsApp</a>
      </div>
    );
  }
  const { order } = last;
  // The saved link comes from localStorage: only ever a wa.me link to our number.
  const waUrl = typeof last.waUrl === "string" && last.waUrl.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?`) ? last.waUrl : waHref(MESSAGES.general);
  const first = order.name.split(/\s+/)[0];
  const copy = async () => {
    try { await navigator.clipboard.writeText(order.code); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch {}
  };
  return (
    <div className="done">
      <p className="done-kicker">Pedido recibido</p>
      <h1 className="done-title">¡Gracias, {first}! Recibimos su pedido</h1>
      <div className="done-code">
        <span className="small muted">Su número de pedido</span>
        <strong className="done-ref num" data-ref>{order.code}</strong>
        <button type="button" className="ci-link" onClick={copy}>{copied ? "Copiado" : "Copiar"}</button>
        <span className="sr-only" aria-live="polite">{copied ? `Número ${order.code} copiado.` : ""}</span>
      </div>
      <p className="lead">
        {noWa
          ? "Toque el botón para mandarnos el pedido por WhatsApp. Ya va escrito, solo toque enviar."
          : "Una persona revisa su pedido y le cotiza el precio total por WhatsApp: lentes, extras y envío. Si WhatsApp no se abrió, use el botón."}
      </p>
      <a className="btn btn-primary btn-lg done-wa" href={waUrl} target="_blank" rel="noopener" data-done-wa>
        <WaIcon size={20} className="wa-on-dark" /> {noWa ? "Abrir WhatsApp y enviar" : "Enviar el pedido por WhatsApp"}
      </a>

      <div className="done-grid">
        <section aria-labelledby="h-next">
          <h2 id="h-next" className="h2-sm">Qué pasa ahora</h2>
          <ol className="timeline">{NEXT_STEPS.map((s) => <li key={s.h}><strong>{s.h}</strong><span>{s.p}</span></li>)}</ol>
        </section>
        <section className="summary" aria-labelledby="h-done-sum">
          <h2 id="h-done-sum" className="summary-title">Su pedido</h2>
          <ul className="co-items">
            {order.items.map((i) => (
              <li key={i.id} className="co-item">
                <img src={thumbOf(i)} alt="" width={96} height={48} />
                <div>
                  <p className="co-item-top"><strong>{i.name}{i.qty > 1 ? ` × ${i.qty}` : ""}</strong><span className="num">{money(i.price * i.qty)}</span></p>
                  <p className="co-item-meta">{i.color} · {describeLens(i)}{i.extras.length ? ` · ${describeExtras(i)}` : ""}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="sum-row"><span>Subtotal <span className="muted">sin graduación</span></span><strong className="num">{money(frameSubtotal(order.items))}</strong></div>
          <dl className="done-dl">
            <dt>Envío a</dt><dd>{order.canton}, {order.province}</dd>
            <dt>Pago</dt><dd>{order.payment}, después de la cotización</dd>
          </dl>
        </section>
      </div>
      <p className="mt-8"><Link className="btn-tertiary" href="/lentes">Seguir viendo lentes</Link></p>
    </div>
  );
}
