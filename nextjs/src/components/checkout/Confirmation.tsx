"use client";
// /pedido-recibido: the order code, a WhatsApp button with the whole order already written (always there,
// even though WhatsApp also opened from the checkout tap), the receta note (with a share button for a receta
// photo kept on the phone, see lib/rx-photo.ts), what happens next, and the summary.
import Link from "next/link";
import { useEffect, useState } from "react";
import { LAST_ORDER, frameSubtotal, money, rxByWhatsapp, useMounted, type Order } from "@/lib/cart";
import { getPhoto } from "@/lib/rx-photo";
import { PairList } from "./Checkout";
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
  const [photos, setPhotos] = useState<File[]>([]);
  const [shared, setShared] = useState("");
  useEffect(() => {
    let saved: Saved | null = null;
    try { saved = JSON.parse(localStorage.getItem(LAST_ORDER) || "null"); } catch {}
    setLast(saved);
    setNoWa(new URLSearchParams(location.search).get("wa") === "0");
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
        <a className="btn btn-primary btn-lg" href={waHref(MESSAGES.general)} target="_blank" rel="noopener"><WaIcon size={20} className="wa-on-dark" /> Escribirnos por WhatsApp</a>
      </div>
    );
  }
  const { order } = last;
  // The saved link comes from localStorage: only ever a wa.me link to our number.
  const waUrl = typeof last.waUrl === "string" && last.waUrl.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?`) ? last.waUrl : waHref(MESSAGES.general);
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
          : "Una persona revisa su pedido y le confirma por WhatsApp el precio final antes de cobrar. Si WhatsApp no se abrió, use el botón."}
      </p>
      <a className="btn btn-primary btn-lg done-wa" href={waUrl} target="_blank" rel="noopener" data-done-wa>
        <WaIcon size={20} className="wa-on-dark" /> {noWa ? "Abrir WhatsApp y enviar" : "Enviar el pedido por WhatsApp"}
      </a>
      {later.length > 0 && (
        <div className="done-rx">
          <p><strong>Falta su receta.</strong> {photos.length ? "Mándenos la foto en el chat de WhatsApp del pedido." : "Mándenos una foto clara en el chat de WhatsApp del pedido."}</p>
          {canShare && <button type="button" className="btn btn-secondary" onClick={share}>Compartir la foto de la receta</button>}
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
            <dt>Envío a</dt><dd>{[order.address, order.district, order.canton, order.province].filter(Boolean).join(", ")}</dd>
            <dt>Pago</dt><dd>{order.payment}, después de la cotización</dd>
          </dl>
        </section>
      </div>
      <p className="mt-8"><Link className="btn-tertiary" href="/lentes">Seguir viendo lentes</Link></p>
    </div>
  );
}
