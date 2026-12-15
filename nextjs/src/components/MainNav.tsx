"use client";
// Desktop menu (from 1024px): centered top links, "Todos los lentes" and "Tipos de lentes" open a mega panel.
// Opens on hover (short delay so passing over does not flash it) and on click; Enter/Space/ArrowDown open it
// from the keyboard; Esc closes and returns focus; a click outside, or focus leaving the menu, closes it.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "@/lib/menu";
import { ArrowIcon } from "./Icons";

export function MainNav({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const nav = useRef<HTMLElement>(null);
  const timer = useRef(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (open == null) return;
    const onDown = (e: PointerEvent) => { if (!nav.current?.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { btns.current[open]?.focus(); setOpen(null); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const hover = (i: number | null, wait: number) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(i), wait);
  };
  const close = () => { clearTimeout(timer.current); setOpen(null); };

  return (
    <nav ref={nav} className="main-nav" aria-label="Principal"
      onMouseLeave={() => hover(null, 180)}
      onBlur={(e) => { if (!nav.current?.contains(e.relatedTarget as Node)) setOpen(null); }}>
      <ul className="main-nav-list">
        {items.map((it, i) => (
          <li key={it.label} className={`main-nav-item${open === i ? " is-open" : ""}`} onMouseEnter={() => hover(it.groups ? i : null, open == null ? 120 : 0)}>
            {it.groups ? (
              <>
                <button ref={(el) => { btns.current[i] = el; }} type="button" className="main-nav-top" aria-expanded={open === i} aria-controls={`mega-${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                  onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setOpen(i); requestAnimationFrame(() => document.querySelector<HTMLElement>(`#mega-${i} a`)?.focus()); } }}>
                  {it.label}<svg className="main-nav-caret" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <div id={`mega-${i}`} className="mega" hidden={open !== i}>
                  <div className="wrap mega-inner">
                    {it.groups.map((g) => (
                      <div key={g.title} className={`mega-col${g.kind ? ` mega-col--${g.kind}` : ""}`}>
                        <p className="mega-title">{g.title}</p>
                        <ul>
                          {g.links.map((l) => (
                            <li key={l.label}>
                              <Link href={l.href} onClick={close}>
                                {l.img && <span className="mega-thumb"><img src={l.img} alt="" width={80} height={40} loading="lazy" /></span>}
                                <span className="mega-link"><span>{l.label}</span>{l.hint && <small>{l.hint}</small>}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {it.feature && (
                      <Link href={it.feature.href} className="mega-feature" onClick={close}>
                        {it.feature.img && <span className="mega-feature-img"><img src={it.feature.img} alt="" width={320} height={160} loading="lazy" /></span>}
                        <span className="mega-feature-title">{it.feature.title} <ArrowIcon size={18} /></span>
                        <span className="mega-feature-text">{it.feature.text}</span>
                      </Link>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <Link href={it.href} className="main-nav-top">{it.label}</Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
