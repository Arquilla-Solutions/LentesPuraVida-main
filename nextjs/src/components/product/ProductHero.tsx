"use client";
// Product top, Warby style: gallery (vertical thumbnails on desktop, a strip under the photo on phones; swipe and
// tap to zoom) on a cool-gray stage, and the buy box: breadcrumb, charcoal title, store rating, frame price with the
// "se cotizan aparte" line, color swatches (?color=), ONE main button, "Escoger lentes", which opens the lens panel
// (src/components/lens), a small WhatsApp link and one compact "Qué incluye" card. Sticky phone bar.
import { useEffect, useRef, useState } from "react";
import type { Shot } from "@/lib/catalog";
import type { CartColor } from "@/lib/cart";
import { openLensPanel, preloadLensPanel } from "@/lib/lens-panel";
import { capture } from "@/lib/posthog";
import { track } from "@/lib/tracking";
import { EXAM_DISCOUNT, FREE_SHIP, REVIEWS_LABEL, STORE_RATING, ratingText } from "@/lib/site";
import { FramePhoto } from "../FramePhoto";
import { ChatIcon, CloseIcon, RxIcon, ShieldIcon, TruckIcon } from "../Icons";
import { waProps } from "../Button";

export interface HeroColor { name: string; slug: string; sw: string; shots: { view: string; label: string; alt: string; shot: Shot }[] }
export interface HeroFrame { slug: string; name: string; price: number; comparePrice: number; kicker: string; colors: HeroColor[]; cartColors: CartColor[] }

const idle = (cb: () => void) => ("requestIdleCallback" in window ? (window as any).requestIdleCallback(cb, { timeout: 4000 }) : setTimeout(cb, 2000));

export function ProductHero({ frame, crumbs }: { frame: HeroFrame; crumbs: React.ReactNode }) {
  const [ci, setCi] = useState(0);
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const [bar, setBar] = useState(false);
  const track_ = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const color = frame.colors[ci];

  // ?color= on load, ViewContent when idle.
  useEffect(() => {
    const want = new URLSearchParams(location.search).get("color");
    const i = frame.colors.findIndex((c) => c.slug === want);
    if (i > 0) setCi(i);
    capture("frame_viewed", { slug: frame.slug, frame: frame.name, color: frame.colors[Math.max(i, 0)].name, price: frame.price });
    idle(() => {
      track("ViewContent", { content_ids: [frame.slug], content_name: frame.name, content_type: "product", value: frame.price, currency: "USD" });
      preloadLensPanel().catch(() => {});
    });
  }, [frame]);

  // Sticky phone bar while the main button is off screen.
  useEffect(() => {
    const el = addRef.current;
    if (!el) return;
    let raf = 0;
    // Shown whenever the main button is off screen (above or below), so "Escoger lentes" is always one tap away on phones.
    const check = () => { raf = 0; const r = el.getBoundingClientRect(); setBar(r.bottom < 0); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    check();
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const pickColor = (i: number) => {
    if (i !== ci) capture("frame_color_changed", { slug: frame.slug, color: frame.colors[i].name });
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

  const choose = () => openLensPanel({ slug: frame.slug, name: frame.name, price: frame.price, colors: frame.cartColors, color: color.name });

  const shots = color.shots;
  return (
    <div className="pdp-grid">
      <div className="pdp-gallery">
        <div className="pdp-stage">
          <div className="pdp-track" ref={track_} onScroll={onScroll} aria-label={`Fotos de los lentes ${frame.name}`}>
            {shots.map((s, i) => (
              <button key={`${color.slug}-${s.view}`} type="button" className="pdp-shot" aria-label={`Ampliar foto: ${s.label}`} onClick={() => setZoom(i)}>
                <FramePhoto shot={s.shot} alt={s.alt} sizes="(min-width: 1024px) 640px, 100vw" eager={i === 0} priority={i === 0 && ci === 0} />
              </button>
            ))}
          </div>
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
        <h1 className="pdp-title">{`Lentes ${frame.name}`}</h1>
        <a className="pdp-rating" href="#opiniones">
          <span className="stars" aria-hidden="true">★★★★★</span>
          <strong className="num">{ratingText(STORE_RATING.score)}</strong>
          <span className="pdp-rating-link">{REVIEWS_LABEL}</span>
        </a>
        <div className="pdp-price">
          <p className="pdp-price-row"><span className="pdp-amount num">${frame.price}</span> <span className="pdp-compare num">En óptica ~${frame.comparePrice}+</span></p>
          <p className="pdp-rx-note">Los lentes graduados se cotizan aparte, según su receta.</p>
        </div>

        <div className="pdp-colors">
          <p className="pdp-color-label" id="color-label">Color: <strong>{color.name}</strong></p>
          <div className="sw-row" role="radiogroup" aria-labelledby="color-label">
            {frame.colors.map((c, i) => (
              <button key={c.slug} type="button" role="radio" aria-checked={i === ci} aria-label={c.name} title={c.name}
                className={`sw-pick${i === ci ? " is-on" : ""}`} onClick={() => pickColor(i)}>
                <span className="swatch swatch--lg" style={{ background: c.sw }} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="buy">
          <button ref={addRef} type="button" className="btn btn-primary btn-block btn-lg btn-pill" onClick={choose}>Escoger lentes</button>
          <p className="pdp-ask">
            <a {...waProps({ msg: `Hola, me interesan los lentes ${frame.name} en color ${color.name}. Tengo una duda.`, place: "product", frame: frame.name, color: color.name, slug: frame.slug, price: frame.price })}>¿Prefiere cotizar o preguntar por WhatsApp?</a>
          </p>
          <div className="pdp-incl-card">
            <p className="pdp-incl-title">Qué incluye</p>
            <ul>
              <li><ShieldIcon size={20} /> Bolsita de microfibra. Tratamientos como anti-rayones o protección UV se eligen al configurar sus lentes</li>
              <li><ChatIcon size={20} /> Cotización sin compromiso por WhatsApp</li>
              <li><TruckIcon size={20} /> Envío gratis en pedidos de ${FREE_SHIP}+</li>
              <li><RxIcon size={20} /> ${EXAM_DISCOUNT} de descuento en examen de la vista</li>
            </ul>
          </div>
        </div>
      </div>

      <div className={`pdp-bar${bar ? " is-on" : ""}`} aria-hidden={!bar}>
        <img src={shots[0].shot.avifSm ?? shots[0].shot.avif} alt="" width={96} height={48} />
        <p><strong>{frame.name}</strong><span className="num">${frame.price} <span className="muted">sin graduación</span></span></p>
        <button type="button" className="btn btn-primary btn-sm" tabIndex={bar ? 0 : -1} onClick={choose}>Escoger lentes</button>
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
        <img src={s.shot.webp ?? s.shot.avif} alt={s.alt} width={s.shot.w} height={s.shot.h} style={{ transformOrigin: origin }} />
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
