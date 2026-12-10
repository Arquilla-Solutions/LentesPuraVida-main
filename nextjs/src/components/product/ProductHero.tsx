"use client";
// Product top: angle gallery (front, side, top; swipe + thumbnails + tap to zoom), color swap (?color=),
// frame price, lens type + extras (no prices), Agregar al carrito, WhatsApp question, and a sticky phone bar.
import { useEffect, useRef, useState } from "react";
import type { Shot } from "@/lib/catalog";
import { addItem, type CartColor } from "@/lib/cart";
import { track } from "@/lib/tracking";
import { FramePhoto } from "../FramePhoto";
import { CloseIcon, WaIcon } from "../Icons";
import { LensPicker } from "../cart/LensPicker";
import { waProps } from "../Button";

export interface HeroColor { name: string; slug: string; sw: string; shots: { view: string; label: string; shot: Shot }[] }
export interface HeroFrame { slug: string; name: string; price: number; comparePrice: number; kicker: string; colors: HeroColor[]; cartColors: CartColor[] }

const idle = (cb: () => void) => ("requestIdleCallback" in window ? (window as any).requestIdleCallback(cb, { timeout: 4000 }) : setTimeout(cb, 2000));

export function ProductHero({ frame, crumbs, ship }: { frame: HeroFrame; crumbs: React.ReactNode; ship: React.ReactNode }) {
  const [ci, setCi] = useState(0);
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const [lens, setLens] = useState("");
  const [extras, setExtras] = useState<string[]>([]);
  const [lensError, setLensError] = useState(false);
  const [added, setAdded] = useState(false);
  const [bar, setBar] = useState(false);
  const track_ = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const color = frame.colors[ci];

  // ?color= on load, ViewContent when idle.
  useEffect(() => {
    const want = new URLSearchParams(location.search).get("color");
    const i = frame.colors.findIndex((c) => c.slug === want);
    if (i > 0) setCi(i);
    idle(() => track("ViewContent", { content_ids: [frame.slug], content_name: frame.name, content_type: "product", value: frame.price, currency: "USD" }));
  }, [frame]);

  // Sticky phone bar while the main button is off screen.
  useEffect(() => {
    const el = addRef.current;
    if (!el) return;
    let raf = 0;
    const check = () => { raf = 0; setBar(el.getBoundingClientRect().bottom < 0); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    window.addEventListener("scroll", onScroll, { passive: true });
    check();
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const pickColor = (i: number) => {
    setCi(i);
    setView(0);
    track_.current?.scrollTo({ left: 0 });
    const u = new URL(location.href);
    if (i === 0) u.searchParams.delete("color"); else u.searchParams.set("color", frame.colors[i].slug);
    history.replaceState(history.state, "", u.pathname + u.search);
  };
  const goView = (i: number) => {
    setView(i);
    const t = track_.current;
    if (t) t.scrollTo({ left: i * t.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const onScroll = () => {
    const t = track_.current;
    if (t) setView(Math.round(t.scrollLeft / Math.max(1, t.clientWidth)));
  };

  const add = () => {
    if (!lens) {
      setLensError(true);
      document.getElementById("buy-lens")?.scrollIntoView({ behavior: "smooth", block: "center" });
      (document.querySelector<HTMLInputElement>("#buy-lens input") ?? null)?.focus({ preventScroll: true });
      return;
    }
    addItem({ slug: frame.slug, name: frame.name, price: frame.price, color: color.name, colors: frame.cartColors, lens, extras });
    track("AddToCart", { content_ids: [frame.slug], content_name: `${frame.name} · ${color.name} · ${lens}`, content_type: "product", value: frame.price, currency: "USD" });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const shots = color.shots;
  const savings = frame.comparePrice - frame.price;
  return (
    <div className="pdp-grid">
      <div className="pdp-gallery">
        <div className="pdp-stage">
          <div className="pdp-track" ref={track_} onScroll={onScroll} aria-label={`Fotos de los lentes ${frame.name}`}>
            {shots.map((s, i) => (
              <button key={`${color.slug}-${s.view}`} type="button" className="pdp-shot" aria-label={`Ampliar foto: ${s.label}`} onClick={() => setZoom(i)}>
                <FramePhoto shot={s.shot} alt={`Lentes ${frame.name} color ${color.name.toLowerCase()}, ${s.label}`} sizes="(min-width: 1024px) 620px, 100vw" eager={i === 0} priority={i === 0 && ci === 0} />
              </button>
            ))}
          </div>
          <div className="pdp-dots" aria-hidden="true">{shots.map((s, i) => <span key={s.view} className={i === view ? "is-on" : ""} />)}</div>
        </div>
        <div className="pdp-thumbs" role="group" aria-label="Ángulos">
          {shots.map((s, i) => (
            <button key={s.view} type="button" className={`pdp-thumb${i === view ? " is-on" : ""}`} aria-label={`Ver ${s.label}`} aria-pressed={i === view} onClick={() => goView(i)}>
              <img src={s.shot.avifSm ?? s.shot.avif} alt="" width={160} height={80} loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </div>

      <div className="pdp-info">
        {crumbs}
        <p className="pdp-kicker">{frame.kicker}</p>
        <h1 className="pdp-title">{frame.name}</h1>
        <div className="pdp-price">
          <p><span className="pdp-amount num">${frame.price}</span> <span className="muted">sin graduación</span></p>
          <p className="small muted">En una óptica local, desde ${frame.comparePrice}. Usted ahorra <strong className="text-brand">${savings}</strong>.</p>
        </div>

        <div className="pdp-colors">
          <p className="lp-legend" id="color-label">Color: <span className="muted">{color.name}</span></p>
          <div className="sw-row" role="radiogroup" aria-labelledby="color-label">
            {frame.colors.map((c, i) => (
              <button key={c.slug} type="button" role="radio" aria-checked={i === ci} aria-label={c.name} title={c.name}
                className={`sw-pick${i === ci ? " is-on" : ""}`} onClick={() => pickColor(i)}>
                <span className="swatch swatch--lg" style={{ background: c.sw }} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <form className="buy" onSubmit={(e) => { e.preventDefault(); add(); }} noValidate>
          <div id="buy-lens">
            <LensPicker id="buy" lens={lens} extras={extras} onLens={(v) => { setLens(v); setLensError(false); }} onExtras={setExtras} lensError={lensError} />
          </div>
          <p className="small muted">Los lentes graduados y los extras se cotizan según su receta. Aquí no se cobra nada.</p>
          <button ref={addRef} type="submit" className={`btn btn-primary btn-block btn-lg${added ? " is-added" : ""}`} aria-live="polite">
            {added ? "Agregado al carrito" : "Agregar al carrito"}
          </button>
        </form>
        <a className="btn btn-secondary btn-block" {...waProps({ msg: `Hola, me interesan los lentes ${frame.name} en color ${color.name}. ¿Me ayudan a cotizarlos?`, place: "product", frame: frame.name, color: color.name, slug: frame.slug, price: frame.price })}>
          <WaIcon size={18} /> Preguntar por WhatsApp
        </a>
        {ship}
      </div>

      <div className={`pdp-bar${bar ? " is-on" : ""}`} aria-hidden={!bar}>
        <img src={shots[0].shot.avifSm ?? shots[0].shot.avif} alt="" width={96} height={48} />
        <p><strong>{frame.name}</strong><span className="num">${frame.price} <span className="muted">sin graduación</span></span></p>
        <button type="button" className="btn btn-primary btn-sm" tabIndex={bar ? 0 : -1} onClick={add}>{added ? "Agregado" : "Agregar"}</button>
      </div>

      {zoom !== null && <Zoom shots={shots} start={zoom} name={frame.name} onClose={() => setZoom(null)} />}
    </div>
  );
}

function Zoom({ shots, start, name, onClose }: { shots: HeroColor["shots"]; start: number; name: string; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [big, setBig] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") { setI((x) => (x + 1) % shots.length); setBig(false); }
      if (e.key === "ArrowLeft") { setI((x) => (x - 1 + shots.length) % shots.length); setBig(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose, shots.length]);
  const s = shots[i];
  return (
    <div className="zoom" role="dialog" aria-modal="true" aria-label={`Foto ampliada de los lentes ${name}`}>
      <button ref={close} type="button" className="icon-btn zoom-close" aria-label="Cerrar" onClick={onClose}><CloseIcon /></button>
      <button type="button" className={`zoom-img${big ? " is-big" : ""}`} aria-label={big ? "Alejar" : "Acercar"}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          setBig((b) => !b);
        }}>
        <img src={s.shot.webp ?? s.shot.avif} alt={`Lentes ${name}, ${s.label}`} width={s.shot.w} height={s.shot.h} style={{ transformOrigin: origin }} />
      </button>
      <div className="zoom-nav" role="group" aria-label="Ángulos">
        {shots.map((x, n) => (
          <button key={x.view} type="button" className={`pdp-thumb${n === i ? " is-on" : ""}`} aria-pressed={n === i} aria-label={`Ver ${x.label}`} onClick={() => { setI(n); setBig(false); }}>
            <img src={x.shot.avifSm ?? x.shot.avif} alt="" width={160} height={80} />
          </button>
        ))}
      </div>
    </div>
  );
}
