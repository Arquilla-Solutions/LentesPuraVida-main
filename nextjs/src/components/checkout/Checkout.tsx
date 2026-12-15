"use client";
// Checkout in three short steps: 1 Contacto, 2 Entrega, 3 Confirmar. The receta is no longer asked here: each
// pair brings its own from the lens panel. Same submission as before: WhatsApp opens from the tap with the
// order already written, the order is saved to /api/order (Turnstile), the Pixel Lead fires only after the
// save is confirmed (eventID = order code), then /pedido-recibido. Nothing is charged here.
import { RxText, keepDots } from "../RxText";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  LAST_ORDER, adSource, clearCart, countItems, describeLens, describeRx, frameSubtotal, makeCode, money, orderLead,
  orderMessage, rxByWhatsapp, thumbOf, useCart, useMounted, type CartItem, type Order,
} from "@/lib/cart";
import { PAYMENTS, PROVINCES } from "@/lib/store";
import { cartParams, orderWasSaved, track } from "@/lib/tracking";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { DELIVERY } from "@/data/content";
import { WaIcon } from "../Icons";

const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,79}$/u;
const EMAIL = /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\]+\.[a-z]{2,}$/i;
const PAY_HINTS: Record<string, string> = { sinpe: "Le pasamos los datos por WhatsApp.", transferencia: "Le pasamos la cuenta por WhatsApp." };
const STEPS = ["Contacto", "Entrega", "Confirmar"] as const;
const phoneDigits = (v: string) => v.replace(/\D/g, "").replace(/^506(?=\d{8}$)/, "");
const prettyPhone = (v: string) => { const d = phoneDigits(v); return `+506 ${d.slice(0, 4)} ${d.slice(4)}`; };
const clean = (v: string, max: number) => v.normalize("NFC").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);

declare global { interface Window { turnstile?: any; lpvTurnstileReady?: () => void } }

/** Compact list for the side summary. */
function Mini({ items }: { items: CartItem[] }) {
  return (
    <ul className="co-items">
      {items.map((i) => (
        <li key={i.id} className="co-item">
          <img src={thumbOf(i)} alt="" width={96} height={48} />
          <div>
            <p className="co-item-top"><strong>{i.name}{i.qty > 1 ? ` × ${i.qty}` : ""}</strong><span className="num">{money(i.price * i.qty)}</span></p>
            <p className="co-item-meta">{keepDots(`${i.color} · ${describeLens(i)}`)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Each pair in full for the Confirmar step: color, lens choices and its receta. */
export function PairList({ items }: { items: CartItem[] }) {
  return (
    <ul className="co-pairs">
      {items.map((i, n) => (
        <li key={i.id} className="co-pair">
          <img src={thumbOf(i)} alt="" width={120} height={60} />
          <div className="co-pair-body">
            <p className="co-item-top"><strong>{items.length > 1 ? `${n + 1}. ` : ""}Lentes {i.name}{i.qty > 1 ? ` × ${i.qty}` : ""}</strong><span className="num">{money(i.price * i.qty)}</span></p>
            <p className="co-item-meta">{keepDots(`${i.color} · ${describeLens(i)}`)}</p>
          </div>
          {i.lens !== "sinreceta" && <p className="co-item-meta co-pair-rx num"><span>Receta:</span> <RxText text={describeRx(i)} /></p>}
        </li>
      ))}
    </ul>
  );
}

export function Checkout({ tsKey }: { tsKey: string }) {
  const items = useCart();
  const mounted = useMounted();
  const code = useMemo(() => (typeof window === "undefined" ? "" : makeCode()), []);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(0); // highest step reached
  const [name, setName] = useState("");
  const [wa, setWa] = useState("");
  const [email, setEmail] = useState("");
  const [prov, setProv] = useState("");
  const [canton, setCanton] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [pay, setPay] = useState<string>(PAYMENTS[0].label);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [sending, setSending] = useState(false);
  const ts = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // InitiateCheckout once, when idle.
  const started = useRef(false);
  useEffect(() => {
    if (!mounted || started.current || !items.length) return;
    started.current = true;
    const run = () => track("InitiateCheckout", cartParams(items.map((i) => ({ slug: i.slug, price: i.price, qty: i.qty }))));
    "requestIdleCallback" in window ? (window as any).requestIdleCallback(run, { timeout: 3000 }) : setTimeout(run, 1500);
  }, [mounted, items]);

  // Cloudflare Turnstile: invisible unless Cloudflare is unsure. Rendered once, stays across the steps.
  useEffect(() => {
    if (!mounted || !tsKey || !items.length) return;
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
  }, [mounted, tsKey, items.length]);

  // New step: to the top, focus its heading.
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo({ top: 0, behavior: "auto" });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const token = () => { try { return widget.current != null ? String(window.turnstile.getResponse(widget.current) || "") : ""; } catch { return ""; } };
  const waitToken = async () => {
    for (let i = 0; i < 40 && !token(); i++) await new Promise((r) => setTimeout(r, 150));
    return token();
  };

  if (!mounted) return <div className="cart-wait" aria-busy="true" />;
  if (!items.length) {
    return (
      <div className="cart-empty">
        <p className="h3">Su carrito está vacío</p>
        <p className="muted">Escoja sus lentes primero y después confirma el pedido aquí.</p>
        <Link href="/lentes" className="btn btn-primary">Ver lentes</Link>
      </div>
    );
  }

  const checks: Record<number, () => Record<string, boolean>> = {
    0: () => ({
      name: !NAME.test(name.trim().replace(/\s+/g, " ")) || name.trim().split(/\s+/).length < 2,
      wa: !/^[245678]\d{7}$/.test(phoneDigits(wa)),
      email: !!email.trim() && !EMAIL.test(email.trim()),
    }),
    1: () => ({ prov: !prov, canton: !canton }),
  };
  const go = (to: number) => { moved.current = true; setStep(to); setDone((d) => Math.max(d, to)); };
  const advance = () => {
    const e = checks[step]?.() ?? {};
    setErrors(e);
    if (Object.values(e).some(Boolean)) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    go(step + 1);
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (step < 2) return advance();
    if (sending) return;
    // Steps 1 and 2 were checked on the way; check again in case the cart or a field changed.
    for (const s of [0, 1]) {
      const e = checks[s]();
      if (Object.values(e).some(Boolean)) { setErrors(e); go(s); return; }
    }
    const order: Order = {
      code,
      ts: new Date().toISOString(),
      name: name.trim().replace(/\s+/g, " "),
      whatsapp: prettyPhone(wa),
      email: email.trim().toLowerCase(),
      province: prov,
      canton,
      district: clean(district, 80),
      address: clean(address, 300),
      payment: pay,
      items,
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
  const inv = (k: string, help?: string) => ({
    "aria-invalid": errors[k] || undefined,
    "aria-describedby": [help, errors[k] ? `e-${k}` : ""].filter(Boolean).join(" ") || undefined,
  });
  const cantons = prov ? PROVINCES[prov] ?? [] : [];
  const n = countItems(items);
  const later = items.filter(rxByWhatsapp);

  return (
    <form className="co-grid" onSubmit={submit} noValidate>
      <div className="co-main">
        <ol className="co-steps" aria-label="Pasos del pedido">
          {STEPS.map((s, i) => (
            <li key={s} className={i === step ? "is-on" : i < step ? "is-done" : ""} aria-current={i === step ? "step" : undefined}>
              {i <= done && i !== step
                ? <button type="button" onClick={() => go(i)}><span className="co-step-n" aria-hidden="true">{i + 1}</span>{s}</button>
                : <span><span className="co-step-n" aria-hidden="true">{i + 1}</span>{s}</span>}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section className="co-sec" aria-labelledby="h-step">
            <h2 id="h-step" className="co-h" ref={heading} tabIndex={-1}>Sus datos</h2>
            <div className="field">
              <label htmlFor="f-name">Nombre y apellido</label>
              <input id="f-name" name="name" type="text" autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.currentTarget.value)} {...inv("name")} />
              {err("name", "Escriba su nombre y apellido, solo con letras.")}
            </div>
            <div className="field">
              <label htmlFor="f-wa">Número de WhatsApp</label>
              <div className="field-tel">
                <span className="field-prefix" aria-hidden="true">+506</span>
                <input id="f-wa" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} placeholder="8888 8888" value={wa}
                  onChange={(e) => setWa(e.currentTarget.value)} {...inv("wa", "h-wa")} />
              </div>
              <p className="field-help" id="h-wa">Por aquí le confirmamos el pedido y el precio.</p>
              {err("wa", "Revise el número: son 8 dígitos y empieza con 2, 4, 5, 6, 7 u 8.")}
            </div>
            <div className="field">
              <label htmlFor="f-email">Correo electrónico <span className="muted">(opcional)</span></label>
              <input id="f-email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={120} value={email}
                onChange={(e) => setEmail(e.currentTarget.value)} {...inv("email", "h-email")} />
              <p className="field-help" id="h-email">Le mandamos una copia del pedido. No enviamos publicidad.</p>
              {err("email", "Revise el correo, por ejemplo nombre@gmail.com.")}
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg">Continuar a la entrega</button>
          </section>
        )}

        {step === 1 && (
          <section className="co-sec" aria-labelledby="h-step">
            <h2 id="h-step" className="co-h" ref={heading} tabIndex={-1}>¿A dónde se lo enviamos?</h2>
            <div className="field-row">
              <div className="field">
                <label htmlFor="f-prov">Provincia</label>
                <select id="f-prov" name="province" autoComplete="address-level1" value={prov} onChange={(e) => { setProv(e.currentTarget.value); setCanton(""); }} {...inv("prov")}>
                  <option value="">Escoja</option>
                  {Object.keys(PROVINCES).map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                {err("prov", "Escoja la provincia.")}
              </div>
              <div className="field">
                <label htmlFor="f-canton">Cantón</label>
                <select id="f-canton" name="canton" autoComplete="address-level2" value={canton} disabled={!prov} onChange={(e) => setCanton(e.currentTarget.value)} {...inv("canton")}>
                  <option value="">{prov ? "Escoja" : "Primero la provincia"}</option>
                  {cantons.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {err("canton", "Escoja el cantón.")}
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-district">Distrito <span className="muted">(opcional)</span></label>
              <input id="f-district" name="district" type="text" autoComplete="address-level3" maxLength={80} value={district} onChange={(e) => setDistrict(e.currentTarget.value)} />
            </div>
            <div className="field">
              <label htmlFor="f-address">Dirección exacta <span className="muted">(opcional)</span></label>
              <textarea id="f-address" name="address" rows={2} autoComplete="street-address" maxLength={300} value={address} onChange={(e) => setAddress(e.currentTarget.value)} aria-describedby="h-address" />
              <p className="field-help" id="h-address">Señas, casa u oficina, o la sucursal de Correos. Si prefiere, nos la da por WhatsApp.</p>
            </div>
            <p className="co-ship">Llega en {DELIVERY}. Le avisamos cuando esté en camino.</p>
            <button type="submit" className="btn btn-primary btn-block btn-lg">Revisar el pedido</button>
          </section>
        )}

        {step === 2 && (
          <section className="co-sec" aria-labelledby="h-step">
            <h2 id="h-step" className="co-h" ref={heading} tabIndex={-1}>Revise y confirme</h2>
            <div className="co-block">
              <div className="co-block-head"><h3>Sus lentes <span className="muted">({n} {n === 1 ? "par" : "pares"})</span></h3><Link className="btn-tertiary" href="/carrito">Editar</Link></div>
              <PairList items={items} />
              {later.length > 0 && (
                <p className="co-flag">
                  {later.length === items.length ? "La receta" : `La receta de ${later.map((i) => i.name).join(" y ")}`} nos la manda por WhatsApp, en el mismo chat del pedido.
                </p>
              )}
            </div>
            <div className="co-recap">
              <div>
                <div className="co-block-head"><h3>Contacto</h3><button type="button" className="btn-tertiary" onClick={() => go(0)}>Editar</button></div>
                <p>{name.trim()}<br />{prettyPhone(wa)}{email.trim() ? <><br />{email.trim()}</> : null}</p>
              </div>
              <div>
                <div className="co-block-head"><h3>Entrega</h3><button type="button" className="btn-tertiary" onClick={() => go(1)}>Editar</button></div>
                <p>{[clean(address, 300), clean(district, 80)].filter(Boolean).join(", ")}{address.trim() || district.trim() ? <br /> : null}{canton}, {prov}</p>
              </div>
            </div>
            <fieldset className="pay">
              <legend className="co-legend">¿Cómo prefiere pagar?</legend>
              {PAYMENTS.map((p) => (
                <label key={p.id} className={`choice-card${pay === p.label ? " is-on" : ""}`}>
                  <input type="radio" name="payment" value={p.label} checked={pay === p.label} onChange={() => setPay(p.label)} />
                  <span className="choice-body"><span className="choice-name">{p.label}</span><span className="choice-hint">{PAY_HINTS[p.id]}</span></span>
                </label>
              ))}
            </fieldset>
            <div className="co-total">
              <div className="sum-row"><span>Subtotal <span className="muted">sin graduación</span></span><strong className="num">{money(frameSubtotal(items))}</strong></div>
              <p className="co-price">Le confirmamos el precio final de los lentes por WhatsApp antes de cobrar.</p>
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg co-submit" aria-busy={sending || undefined} disabled={sending}>
              <WaIcon size={20} className="wa-on-dark" /> {sending ? "Enviando su pedido…" : "Confirmar pedido"}
            </button>
            <p className="co-after small muted">Nada se cobra ahora. Se abre WhatsApp con su pedido ya escrito: solo toque enviar.</p>
          </section>
        )}
        <div className="co-ts" ref={ts} />
      </div>

      <aside className="summary co-aside" aria-labelledby="h-co-sum">
        <h2 id="h-co-sum" className="summary-title">Su pedido</h2>
        <Mini items={items} />
        <div className="sum-row"><span>Subtotal <span className="muted">sin graduación</span></span><strong className="num">{money(frameSubtotal(items))}</strong></div>
      </aside>
    </form>
  );
}
