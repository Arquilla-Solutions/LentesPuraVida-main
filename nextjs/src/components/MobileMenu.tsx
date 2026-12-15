"use client";
// Phone and tablet menu (under 1024px): a full-height sheet from the left. The same sections as the desktop
// menu; "Todos los lentes" and "Tipos de lentes" fold open (one at a time). Big tap targets, Esc and the
// backdrop close it, page scroll locks while open, focus goes back to the menu button.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MENU_MORE, type MenuItem } from "@/lib/menu";
import { WHATSAPP_DISPLAY } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { usePresence } from "@/lib/use-presence";
import { waProps } from "./Button";
import { ChevronIcon, CloseIcon, MenuIcon, WaIcon } from "./Icons";

export function MobileMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onWide = () => matchMedia("(min-width: 1024px)").matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onWide);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onWide);
      toggleRef.current?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);
  const fx = usePresence(open);
  return (
    <>
      <button ref={toggleRef} type="button" className="icon-btn menu-toggle" aria-label="Abrir menú" aria-expanded={open} onClick={() => setOpen(true)}>
        <MenuIcon />
      </button>
      {fx.mounted && (
        <div className="menu-sheet" role="dialog" aria-modal="true" aria-label="Menú" data-closing={fx.closing || undefined}>
          <div className="menu-scrim" onClick={close} />
          <div className="menu-panel">
            <div className="menu-head">
              <Link href="/" className="site-logo" aria-label="Lentes Pura Vida, inicio" onClick={close}><img src="/logo.svg" alt="" width={126} height={34} /></Link>
              <button ref={closeRef} type="button" className="icon-btn" aria-label="Cerrar menú" onClick={close}><CloseIcon /></button>
            </div>
            <nav aria-label="Menú del sitio" className="menu-nav">
              <ul className="menu-list">
                {items.map((it) => {
                  if (!it.groups) {
                    return <li key={it.label}><Link className="menu-row" href={it.href} onClick={close}>{it.label}<ChevronIcon size={18} /></Link></li>;
                  }
                  const on = section === it.label;
                  const id = `menu-${it.label.replace(/\s+/g, "-").toLowerCase()}`;
                  return (
                    <li key={it.label}>
                      <button type="button" className="menu-row" aria-expanded={on} aria-controls={id} onClick={() => setSection(on ? null : it.label)}>
                        {it.label}<span className={`menu-plus${on ? " is-on" : ""}`} aria-hidden="true" />
                      </button>
                      <div id={id} className="menu-fold" hidden={!on}>
                        {it.groups.map((g) => (
                          <div key={g.title} className="menu-group">
                            <p className="menu-group-title">{g.title}</p>
                            <ul className={g.kind === "pills" ? "menu-pills" : g.kind === "thumbs" ? "menu-thumbs" : "menu-sub"}>
                              {g.links.map((l) => (
                                <li key={l.label}>
                                  <Link href={l.href} onClick={close}>
                                    {l.img && <img src={l.img} alt="" width={64} height={32} loading="lazy" />}
                                    <span>{l.label}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <ul className="menu-more">
                {MENU_MORE.map((l) => <li key={l.href}><Link href={l.href} onClick={close}>{l.label}</Link></li>)}
              </ul>
            </nav>
            <a className="btn btn-secondary btn-block menu-wa" {...waProps({ msg: MESSAGES.general, place: "menu" })}>
              <WaIcon /> WhatsApp {WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
