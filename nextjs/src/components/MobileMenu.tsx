"use client";
// Phone menu: a right-side sheet. Esc and the backdrop close it; page scroll locks while open.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/catalog";
import { WHATSAPP_DISPLAY } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "./Button";
import { ArrowIcon, CloseIcon, MenuIcon, WaIcon } from "./Icons";

const LINKS = [
  { href: "/lentes", label: "Todos los lentes" },
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/lentes-y-tratamientos", label: "Tipos de lentes y extras" },
  { href: "/envios-y-garantia", label: "Envíos y garantía" },
  { href: "/sobre-nosotros", label: "Sobre nosotros" },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <button ref={toggleRef} type="button" className="icon-btn menu-toggle" aria-label="Abrir menú" aria-expanded={open} onClick={() => setOpen(true)}>
        <MenuIcon />
      </button>
      {open && (
        <div className="menu-sheet" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="menu-scrim" onClick={() => setOpen(false)} />
          <div className="menu-panel">
            <div className="flex justify-end">
              <button ref={closeRef} type="button" className="icon-btn" aria-label="Cerrar menú" onClick={() => setOpen(false)}>
                <CloseIcon />
              </button>
            </div>
            <div className="menu-cats">
              {CATEGORIES.map((c) => (
                <Link key={c.id} href={c.path} onClick={() => setOpen(false)}>{c.label}</Link>
              ))}
            </div>
            <nav aria-label="Menú del sitio">
              {LINKS.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                  {l.label} <ArrowIcon size={18} />
                </Link>
              ))}
            </nav>
            <a className="btn btn-secondary btn-block mt-6" {...waProps({ msg: MESSAGES.general, place: "menu" })}>
              <WaIcon /> WhatsApp {WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
