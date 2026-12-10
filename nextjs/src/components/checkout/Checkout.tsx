"use client";
// Checkout: pairs + receta (per pair if wanted), contact and delivery, payment, Turnstile, submit.
// Same flow as ../src/pages/checkout.astro: WhatsApp opens from the tap with the order already written,
// the order is saved to /api/order (Turnstile), the Pixel Lead fires only after the save is confirmed
// (eventID = order code), then /pedido-recibido. Nothing is charged here.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  LAST_ORDER, adSource, clearCart, countItems, describeExtras, describeLens, frameSubtotal, makeCode, money, orderLead,
  orderMessage, thumbOf, useCart, useMounted, withExtraForAll, type CartItem, type Order, type PairRx,
} from "@/lib/cart";
import { LENSES_WITH_ADD, PAYMENTS, PROVINCES } from "@/lib/store";
import { cartParams, orderWasSaved, track } from "@/lib/tracking";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { DELIVERY, NEXT_STEPS } from "@/data/content";
import { RxFields, newRx, readRx, rxErrors, type RxState } from "./RxFields";
import { WaIcon } from "../Icons";

const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,79}$/u;
const EMAIL = /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\]+\.[a-z]{2,}$/i;
const PAY_HINTS: Record<string, string> = { sinpe: "Le pasamos los datos por WhatsApp.", transferencia: "Le pasamos la cuenta por WhatsApp." };
const phoneDigits = (v: string) => v.replace(/\D/g, "").replace(/^506(?=\d{8}$)/, "");
const prettyPhone = (v: string) => { const d = phoneDigits(v); return `+506 ${d.slice(0, 4)} ${d.slice(4)}`; };
const cleanFor = (v: string) => v.normalize("NFC").replace(/[^\p{L}\p{M}\p{N} .,'()-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 40);
const needsAdd = (items: CartItem[]) => items.some((i) => LENSES_WITH_ADD.includes(i.lens));

declare global { interface Window { turnstile?: any; lpvTurnstileReady?: () => void } }

function Summary({ items }: { items: CartItem[] }) {
  return (
    <ul className="co-items">
      {items.map((i) => (
        <li key={i.id} className="co-item">
          <img src={thumbOf(i)} alt="" width={96} height={48} />
          <div>
            <p className="co-item-top"><strong>{i.name}{i.qty > 1 ? ` × ${i.qty}` : ""}</strong><span className="num">{money(i.price * i.qty)}</span></p>
            <p className="co-item-meta">{i.color} · {describeLens(i)}{i.extras.length ? ` · ${describeExtras(i)}` : ""}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Checkout({ tsKey }: { tsKey: string }) {
  const cart = useCart();
  const mounted = useMounted();
  const code = useMemo(() => (typeof window === "undefined" ? "" : makeCode()), []);
  const [ar, setAr] = useState(false);
  const [rx, setRx] = useState<RxState>(newRx());
  const [own, setOwn] = useState<Record<string, { on: boolean; for: string; rx: RxState }>>({});
  const [name, setName] = useState("");
  const [wa, setWa] = useState("");
  const [email, setEmail] = useState("");
  const [prov, setProv] = useState("");
  const [canton, setCanton] = useState("");
  const [pay, setPay] = useState<string>(PAYMENTS[0].label);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [rxErr, setRxErr] = useState<Record<string, string[]>>({});
  const [alert, setAlert] = useState("");
  const [sending, setSending] = useState(false);
  const ts = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const items = ar ? withExtraForAll(cart, "antirreflejo") : cart;

  // InitiateCheckout once, when idle.
  const started = useRef(false);
  useEffect(() => {
    if (!mounted || started.current || !cart.length) return;
    started.current = true;
    const run = () => track("InitiateCheckout", cartParams(cart.map((i) => ({ slug: i.slug, price: i.price, qty: i.qty }))));
    "requestIdleCallback" in window ? (window as any).requestIdleCallback(run, { timeout: 3000 }) : setTimeout(run, 1500);
  }, [mounted, cart]);

  // Cloudflare Turnstile: invisible unless Cloudflare is unsure.
  useEffect(() => {
    if (!mounted || !tsKey || !cart.length) return;
    const render = () => {
      try {
        if (ts.current && window.turnstile && widget.current == null) {
          widget.current = window.turnstile.render(ts.current, { sitekey: tsKey, action: "checkout", appearance: "interaction-only", "refresh-expired": "auto", language: "es" });
        }
      } catch {}
    };
    if (window.turnstile) return render();
    window.lpvTurnstileReady = render;
    if (!document.querySelector("script[data-turnstile]")) {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=lpvTurnstileReady";
      s.async = true;
      s.defer = true;
      s.dataset.turnstile = "";
      document.head.append(s);
    }
  }, [mounted, tsKey, cart.length]);

  const token = () => { try { return widget.current != null ? String(window.turnstile.getResponse(widget.current) || "") : ""; } catch { return ""; } };
  const waitToken = async () => {
    for (let i = 0; i < 40 && !token(); i++) await new Promise((r) => setTimeout(r, 150));
    return token();
  };

  if (!mounted) return <div className="cart-wait" aria-busy="true" />;
  if (!cart.length) {
    return (
      <div className="cart-empty">
        <p className="h3">Su carrito está vacío</p>
        <p className="muted">Escoja sus lentes primero y después confirma el pedido aquí.</p>
        <Link href="/lentes" className="btn btn-primary">Ver lentes</Link>
      </div>
    );
  }

  const multi = items.length > 1;
  const ownOf = (id: string) => own[id] ?? { on: false, for: "", rx: newRx() };
  const defaultItems = items.filter((i) => !ownOf(i.id).on);
  const allOwn = multi && defaultItems.length === 0;

  const validate = () => {
    const e: Record<string, boolean> = {
      name: !NAME.test(name.trim().replace(/\s+/g, " ")) || name.trim().split(/\s+/).length < 2,
      wa: !/^[245678]\d{7}$/.test(phoneDigits(wa)),
      email: !!email.trim() && !EMAIL.test(email.trim()),
      prov: !prov,
      canton: !canton,
    };
    const re: Record<string, string[]> = {};
    if (!allOwn) re.main = rxErrors(rx, needsAdd(defaultItems));
    for (const i of items) { const o = ownOf(i.id); if (o.on) re[i.id] = rxErrors(o.rx, needsAdd([i])); }
    setErrors(e);
    setRxErr(re);
    const bad = Object.values(e).some(Boolean) || Object.values(re).some((l) => l.length);
    return !bad;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (sending) return;
    if (!validate()) {
      setAlert("Revise los campos marcados.");
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true'], .field-err")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    setAlert("");
    const pairRx: Record<string, PairRx> = {};
    for (const i of items) {
      const o = ownOf(i.id);
      if (o.on) pairRx[i.id] = { prescription: o.rx.mode, rx: o.rx.mode === "typed" ? readRx(o.rx, needsAdd([i])) : null, for: cleanFor(o.for) };
    }
    const order: Order = {
      code,
      ts: new Date().toISOString(),
      name: name.trim().replace(/\s+/g, " "),
      whatsapp: prettyPhone(wa),
      email: email.trim().toLowerCase(),
      province: prov,
      canton,
      rx: allOwn ? "whatsapp" : rx.mode,
      rxValues: !allOwn && rx.mode === "typed" ? readRx(rx, needsAdd(defaultItems)) : null,
      payment: pay,
      items,
      pairRx,
      source: adSource(),
    };
    const message = orderMessage(order);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    // Open WhatsApp from the tap itself (browsers allow that), even if the save fails.
    const win = window.open(waUrl, "_blank");
    if (win) { try { win.opener = null; } catch {} }
    setSending(true);
    let saved = false;
    try {
      const res = await fetch("/api/order", {
        method: "POST", keepalive: true, credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...orderLead(order), turnstile: await waitToken() }),
      });
      saved = await orderWasSaved(res);
    } catch {}
    try { localStorage.setItem(LAST_ORDER, JSON.stringify({ order, message, waUrl, saved })); } catch {}
    if (saved) track("Lead", cartParams(items.map((i) => ({ slug: i.slug, price: i.price, qty: i.qty }))), order.code);
    clearCart();
    location.assign(`/pedido-recibido${win ? "" : "?wa=0"}`);
  };

  const err = (k: string, text: string) => (errors[k] ? <p className="field-err" id={`e-${k}`}>{text}</p> : null);
  const cantons = prov ? PROVINCES[prov] ?? [] : [];
  const n = countItems(items);

  return (
    <form className="co-grid" onSubmit={submit} noValidate>
      <div className="co-main">
        {alert && <p className="co-alert" role="alert">{alert}</p>}

        <section className="co-sec" aria-labelledby="h-1">
          <h2 id="h-1" className="co-h"><span className="co-num" aria-hidden="true">1</span> Sus lentes y su receta</h2>
          <div className="co-pairs-head"><p className="small muted">{n} {n === 1 ? "par" : "pares"}</p><Link className="btn-tertiary" href="/carrito">Editar el carrito</Link></div>
          <Summary items={items} />
          <label className="co-addon">
            <input type="checkbox" checked={ar} onChange={(e) => setAr(e.currentTarget.checked)} />
            <span><strong>¿Le agregamos antirreflejo a todos sus pares?</strong><small>Menos reflejos de noche, al manejar y en pantallas. Va en su cotización por WhatsApp.</small></span>
          </label>

          {!allOwn && (
            <>
              <h3 className="co-sub" id="h-rx">¿Cómo nos da su receta?</h3>
              {multi && <p className="small muted">Esta receta es para todos los pares, salvo los que marque abajo.</p>}
              <RxFields p="" value={rx} onChange={setRx} needAdd={needsAdd(defaultItems)} errors={rxErr.main ?? []} labelledby="h-rx" />
            </>
          )}
          {multi && (
            <div className="rx-pairs">
              {items.map((i, k) => {
                const o = ownOf(i.id);
                const set = (patch: Partial<typeof o>) => setOwn({ ...own, [i.id]: { ...o, ...patch } });
                return (
                  <div key={i.id} className="rx-pair">
                    <p className="rx-pair-name" id={`rx-${i.id}`}>Par {k + 1}: {i.name}, {i.color}</p>
                    <label className="rx-check">
                      <input type="checkbox" checked={o.on} onChange={(e) => set({ on: e.currentTarget.checked })} aria-describedby={`rx-${i.id}`} />
                      <span>Este par usa otra receta</span>
                    </label>
                    {o.on && (
                      <div className="rx-pair-body">
                        <div className="field">
                          <label htmlFor={`f-${i.id}-for`}>¿Para quién? <span className="muted">(opcional)</span></label>
                          <input id={`f-${i.id}-for`} type="text" maxLength={40} autoComplete="off" placeholder="Ej.: Mamá" value={o.for} onChange={(e) => set({ for: e.currentTarget.value })} />
                        </div>
                        <RxFields p={`${i.id}-`} value={o.rx} onChange={(r) => set({ rx: r })} needAdd={needsAdd([i])} errors={rxErr[i.id] ?? []} labelledby={`rx-${i.id}`} help={false} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="co-sec" aria-labelledby="h-2">
          <h2 id="h-2" className="co-h"><span className="co-num" aria-hidden="true">2</span> Sus datos y la entrega</h2>
          <div className="field">
            <label htmlFor="f-name">Nombre y apellido</label>
            <input id="f-name" name="name" type="text" autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.currentTarget.value)}
              aria-invalid={errors.name || undefined} aria-describedby={errors.name ? "e-name" : undefined} />
            {err("name", "Escriba su nombre y apellido, solo con letras.")}
          </div>
          <div className="field">
            <label htmlFor="f-wa">Número de WhatsApp</label>
            <div className="field-tel">
              <span className="field-prefix" aria-hidden="true">+506</span>
              <input id="f-wa" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} placeholder="8888 8888" value={wa}
                onChange={(e) => setWa(e.currentTarget.value)} aria-invalid={errors.wa || undefined} aria-describedby={errors.wa ? "h-wa e-wa" : "h-wa"} />
            </div>
            <p className="field-help" id="h-wa">Por aquí le mandamos el precio total.</p>
            {err("wa", "Revise el número: son 8 dígitos y empieza con 2, 4, 5, 6, 7 u 8.")}
          </div>
          <div className="field">
            <label htmlFor="f-email">Correo electrónico <span className="muted">(opcional)</span></label>
            <input id="f-email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={120} value={email}
              onChange={(e) => setEmail(e.currentTarget.value)} aria-invalid={errors.email || undefined} aria-describedby={errors.email ? "h-email e-email" : "h-email"} />
            <p className="field-help" id="h-email">Le mandamos una copia del pedido. No enviamos publicidad.</p>
            {err("email", "Revise el correo, por ejemplo nombre@gmail.com.")}
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="f-prov">Provincia</label>
              <select id="f-prov" name="province" autoComplete="address-level1" value={prov} onChange={(e) => { setProv(e.currentTarget.value); setCanton(""); }}
                aria-invalid={errors.prov || undefined} aria-describedby={errors.prov ? "e-prov" : undefined}>
                <option value="">Escoja</option>
                {Object.keys(PROVINCES).map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              {err("prov", "Escoja la provincia.")}
            </div>
            <div className="field">
              <label htmlFor="f-canton">Cantón</label>
              <select id="f-canton" name="canton" autoComplete="address-level2" value={canton} disabled={!prov} onChange={(e) => setCanton(e.currentTarget.value)}
                aria-invalid={errors.canton || undefined} aria-describedby={errors.canton ? "e-canton" : undefined}>
                <option value="">{prov ? "Escoja" : "Primero la provincia"}</option>
                {cantons.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {err("canton", "Escoja el cantón.")}
            </div>
          </div>
          <ul className="co-ship">
            <li>Llega en {DELIVERY}.</li>
            <li>Le avisamos cuando esté en camino.</li>
            <li>Las señas exactas se las pedimos por WhatsApp cuando confirme.</li>
          </ul>
          <h3 className="co-sub" id="h-pago">¿Cómo prefiere pagar?</h3>
          <fieldset className="pay" aria-labelledby="h-pago">
            {PAYMENTS.map((p) => (
              <label key={p.id} className={`choice-card${pay === p.label ? " is-on" : ""}`}>
                <input type="radio" name="payment" value={p.label} checked={pay === p.label} onChange={() => setPay(p.label)} />
                <span className="choice-body"><span className="choice-name">{p.label}</span><span className="choice-hint">{PAY_HINTS[p.id]}</span></span>
              </label>
            ))}
          </fieldset>
          <p className="field-help">Usted paga solo cuando le confirmemos el precio total y esté de acuerdo.</p>
        </section>

        <section className="co-sec" aria-labelledby="h-3">
          <h2 id="h-3" className="co-h"><span className="co-num" aria-hidden="true">3</span> Qué pasa después</h2>
          <ol className="timeline">{NEXT_STEPS.map((s) => <li key={s.h}><strong>{s.h}</strong><span>{s.p}</span></li>)}</ol>
          <div className="co-ts" ref={ts} />
          <button type="submit" className="btn btn-primary btn-block btn-lg co-submit" aria-busy={sending || undefined} disabled={sending}>
            <WaIcon size={20} className="wa-on-dark" /> {sending ? "Enviando su pedido…" : "Confirmar pedido"}
          </button>
          <p className="co-after small muted">Nada se cobra ahora. Se abre WhatsApp con su pedido ya escrito: solo toque enviar.</p>
        </section>
      </div>

      <aside className="summary co-aside" aria-labelledby="h-co-sum">
        <h2 id="h-co-sum" className="summary-title">Su pedido</h2>
        <Summary items={items} />
        <div className="sum">
          <div className="sum-row"><span>Subtotal <span className="muted">sin graduación</span></span><strong className="num">{money(frameSubtotal(items))}</strong></div>
          <div className="sum-row sum-row--soft"><span>Lentes graduados y extras</span><span>Según su receta</span></div>
          <div className="sum-row sum-row--soft"><span>Envío</span><span>Va en su cotización</span></div>
          <p className="sum-note">Una persona le manda por WhatsApp el precio total. No se cobra nada ahora.</p>
        </div>
      </aside>
    </form>
  );
}
