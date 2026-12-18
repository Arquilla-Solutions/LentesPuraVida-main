"use client";
// Desktop menu (from 1024px): "Lentes" and "Lentes de sol" open a full-width 4-column mega panel under the header,
// "Cómo funciona" and "Preguntas" are plain links. Opens on hover (short delay so passing over does not flash it)
// and on click; Enter/Space/ArrowDown open it from the keyboard; Esc closes and returns focus; a click outside,
// focus leaving the menu, or a click on any link inside closes it.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "@/lib/menu";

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
                  {it.label}
                </button>
                <div id={`mega-${i}`} className="mega" hidden={open !== i}>
                  <div className="wrap mega-inner">
                    {it.groups.map((g) => (
                      <div key={g.title} className="mega-col">
                        <p className="mega-title">{g.title}</p>
                        <ul>
                          {g.links.map((l) => <li key={l.label}><Link href={l.href} onClick={close}>{l.label}</Link></li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <Link href={it.href} className="main-nav-top" onClick={close}>{it.label}</Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
