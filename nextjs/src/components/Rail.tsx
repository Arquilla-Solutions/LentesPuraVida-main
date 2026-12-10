"use client";
// Horizontal scroller for the hero banners, product rows and reviews. Native scroll-snap does the swipe; this
// adds arrows (desktop), dots and an optional auto-advance. Auto-advance pauses on hover, focus, touch and a
// hidden tab, has a pause button, and never runs with prefers-reduced-motion. No motion library.
import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronIcon, PauseIcon, PlayIcon } from "./Icons";

export function Rail({ label, children, className = "", autoplay = 0, dots = false, itemLabel }: {
  label: string; children: ReactNode; className?: string; autoplay?: number; dots?: boolean; itemLabel?: string;
}) {
  const items = Children.toArray(children);
  const n = items.length;
  const track = useRef<HTMLUListElement>(null);
  const [idx, setIdx] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: n <= 1 });
  const [playing, setPlaying] = useState(autoplay > 0);
  const hold = useRef(false);
  const idxRef = useRef(0);

  const measure = () => {
    const t = track.current;
    if (!t) return;
    const w = t.clientWidth || 1;
    const i = Math.min(n - 1, Math.round(t.scrollLeft / w));
    idxRef.current = i;
    setIdx(i);
    setEdge({ start: t.scrollLeft < 4, end: t.scrollLeft + w > t.scrollWidth - 4 });
  };
  const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;
  const goTo = (i: number) => {
    const t = track.current;
    if (t) t.scrollTo({ left: i * t.clientWidth, behavior: smooth() });
  };
  const page = (d: 1 | -1) => {
    const t = track.current;
    if (!t) return;
    if (dots) goTo((idxRef.current + d + n) % n);
    else t.scrollBy({ left: d * Math.max(200, t.clientWidth * 0.85), behavior: smooth() });
  };

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    measure();
    const t = track.current;
    if (!t) return;
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!autoplay || !playing || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (hold.current || document.hidden) return;
      goTo((idxRef.current + 1) % n);
    }, autoplay);
    return () => clearInterval(id);
  }, [autoplay, playing, n]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className={`rail ${className}`}
      role="region"
      aria-roledescription="carrusel"
      aria-label={label}
      onMouseEnter={() => (hold.current = true)}
      onMouseLeave={() => (hold.current = false)}
      onFocus={() => (hold.current = true)}
      onBlur={() => (hold.current = false)}
      onTouchStart={() => setPlaying(false)}
    >
      <ul className="rail-track" ref={track} onScroll={measure}>
        {items.map((it, i) => (
          <li key={i} className="rail-item">
            {itemLabel ? <div className="rail-slot" role="group" aria-roledescription={itemLabel} aria-label={`${i + 1} de ${n}`}>{it}</div> : it}
          </li>
        ))}
      </ul>
      {n > 1 && (
        <>
          <button type="button" className="rail-arrow rail-arrow--prev" aria-label="Anterior" onClick={() => page(-1)} disabled={!dots && edge.start}><ChevronIcon dir="left" /></button>
          <button type="button" className="rail-arrow rail-arrow--next" aria-label="Siguiente" onClick={() => page(1)} disabled={!dots && edge.end}><ChevronIcon /></button>
        </>
      )}
      {dots && n > 1 && (
        <div className="rail-dots">
          {autoplay > 0 && (
            <button type="button" className="rail-play" aria-label={playing ? "Pausar el carrusel" : "Reanudar el carrusel"} onClick={() => setPlaying((p) => !p)}>
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
          )}
          {items.map((_, i) => (
            <button key={i} type="button" className={`rail-dot${i === idx ? " is-on" : ""}`} aria-label={`Ir al ${i + 1} de ${n}`} aria-current={i === idx || undefined} onClick={() => goTo(i)} />
          ))}
        </div>
      )}
    </div>
  );
}
