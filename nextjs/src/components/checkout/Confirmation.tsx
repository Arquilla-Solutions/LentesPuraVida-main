"use client";
// /pedido-recibido: the end of checkout since 2026-12-16. The order number is the hero (save it), then the receta
// note (with a share button for a receta photo kept on the phone, see lib/rx-photo.ts), what happens next, the summary
// with the address, and a small optional WhatsApp link with the order number. WhatsApp is no longer opened on submit.
// PostHog: order_confirmed_viewed once, whatsapp_clicked (placement thank-you) on these links, which have no data-wa.
// The name, phone, email and address shown here carry .ph-mask.
import Link from "next/link";
import { useEffect, useState } from "react";
import { LAST_ORDER, frameSubtotal, money, rxByWhatsapp, useMounted, type Order } from "@/lib/cart";
import { getPhoto } from "@/lib/rx-photo";
import { PairList } from "./Checkout";
import { NEXT_STEPS } from "@/data/content";
import { MESSAGES, waHref } from "@/lib/whatsapp";
import { WaIcon } from "../Icons";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { capture, captureBeacon } from "@/lib/posthog";
import { track } from "@/lib/tracking";

type Saved = { order: Order; message: string; waUrl: string; saved?: boolean };

const waTap = (kind: string, order_code?: string) => {
  track("Contact", { content_name: "thank-you", content_type: "product" });
  captureBeacon("whatsapp_clicked", { placement: "thank-you", kind, page: "/pedido-recibido", order_code });
};

export function Confirmation() {
  const mounted = useMounted();
  const [last, setLast] = useState<Saved | null>(null);
  const [copied, setCopied] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [shared, setShared] = useState("");
  useEffect(() => {
    let saved: Saved | null = null;
    try { saved = JSON.parse(localStorage.getItem(LAST_ORDER) || "null"); } catch {}
    setLast(saved);
    if (saved?.order) capture("order_confirmed_viewed", { order_code: saved.order.code, pairs: saved.order.items.reduce((n, i) => n + i.qty, 0), saved: saved.saved !== false });
    // Receta photos picked in the lens panel, if this phone can share files.
    const ids = (saved?.order?.items ?? []).filter((i) => i.rx?.prescription === "photo").map((i) => i.id);
    if (ids.length) Promise.all(ids.map(getPhoto)).then((fs) => setPhotos(fs.filter((f): f is File => !!f)));
  }, []);
  if (!mounted) return <div className="cart-wait" aria-busy="true" />;

  if (!last?.order) {
    return (
      <div className="done">
        <h1 className="done-title">No encontramos un pedido reciente</h1>
        <p className="lead">Si ya nos escribió por WhatsApp, le respondemos ahí. Si no, puede escribirnos ahora.</p>
        <a className="btn btn-primary btn-lg" href={waHref(MESSAGES.general)} target="_blank" rel="noopener" onClick={() => waTap("no-order")}><WaIcon size={20} className="wa-on-dark" /> Escribirnos por WhatsApp</a>
      </div>
    );
  }
  const { order } = last;
  const first = order.name.split(/\s+/)[0];
  const later = order.items.filter((i) => i.rx && rxByWhatsapp(i));
  const canShare = photos.length > 0 && typeof navigator !== "undefined" && !!navigator.canShare?.({ files: photos });
  const share = async () => {
    try { await navigator.share({ files: photos, text: `Receta del pedido ${order.code}` }); setShared("Listo. Si no la mandó al chat de Lentes Pura Vida, adjúntela ahí."); }
    catch { setShared(""); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(order.code); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch {}
  };
  // Small optional WhatsApp link, always with the order number written.
  const askUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola, tengo una consulta sobre mi pedido ${order.code}.`)}`;
  const rxUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola, les mando la foto de mi receta del pedido ${order.code}.`)}`;
  const notSaved = last.saved === false;
  const tap = (kind: string) => waTap(kind, order.code);
  return (
    <div className="done">
      <p className="done-kicker">Pedido recibido</p>
      <h1 className="done-title">¡Gracias, <span className="ph-mask">{first}</span>! Recibimos su pedido</h1>
      <div className="done-code done-code--hero">
        <span className="done-code-label">Su número de pedido:</span>
        <strong className="done-ref num" data-ref>{order.code}</strong>
        <button type="button" className="ci-link" onClick={copy}>{copied ? "Copiado" : "Copiar"}</button>
        <span className="sr-only" aria-live="polite">{copied ? `Número ${order.code} copiado.` : ""}</span>
        <p className="done-save">Guarde este número para cualquier consulta.</p>
      </div>
      <p className="lead">
        {notSaved
          ? "No pudimos guardar su pedido en nuestro sistema. Escríbanos por WhatsApp con su número de pedido y lo tomamos ahí mismo."
          : <>Una persona revisa su pedido y le escribe por WhatsApp al <span className="ph-mask">{order.whatsapp}</span>{order.email ? <> y a su correo</> : null} con el precio final antes de cobrar.</>}
      </p>
      {later.length > 0 && (
        <div className="done-rx">
          <p><strong>Falta su receta.</strong> Cuando pueda, mándenos una foto clara de su receta por WhatsApp con su número de pedido.</p>
          <div className="done-rx-actions">
            {canShare && <button type="button" className="btn btn-secondary btn-sm" onClick={share}>Compartir la foto de la receta</button>}
            <a className="btn-tertiary done-rx-link" href={rxUrl} target="_blank" rel="noopener" onClick={() => tap("receta")}><WaIcon size={18} /> Mandar la receta por WhatsApp</a>
          </div>
          {shared && <p className="small muted" role="status">{shared}</p>}
        </div>
      )}

      <div className="done-grid">
        <section aria-labelledby="h-next">
          <h2 id="h-next" className="h2-sm">Qué pasa ahora</h2>
          <ol className="timeline">{NEXT_STEPS.map((s) => <li key={s.h}><strong>{s.h}</strong><span>{s.p}</span></li>)}</ol>
        </section>
        <section className="summary" aria-labelledby="h-done-sum">
          <h2 id="h-done-sum" className="summary-title">Su pedido</h2>
          <PairList items={order.items.map((i) => ({ ...i, rx: i.rx ?? { prescription: "whatsapp", rx: null, for: "" }, extras: i.extras ?? [] }))} />
          <div className="sum-row"><span>Subtotal <span className="muted">sin graduación</span></span><strong className="num">{money(frameSubtotal(order.items))}</strong></div>
          <dl className="done-dl">
            <dt>Envío a</dt><dd className="ph-mask">{[order.address, order.district, order.canton, order.province].filter(Boolean).join(", ")}</dd>
            <dt>Pago</dt><dd>{order.payment}, después de la cotización</dd>
          </dl>
        </section>
      </div>
      <div className="done-foot">
        <a className={notSaved ? "btn btn-primary btn-lg" : "btn btn-secondary btn-sm done-ask"} href={askUrl} target="_blank" rel="noopener" data-done-wa onClick={() => tap("ask")}>
          <WaIcon size={18} /> ¿Preguntas? Escríbanos por WhatsApp
        </a>
        <Link className="btn-tertiary" href="/lentes">Seguir viendo lentes</Link>
      </div>
    </div>
  );
}
