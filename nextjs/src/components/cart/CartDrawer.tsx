"use client";
// Cart drawer: opens from the header bag and after "Agregar al carrito". Esc and the backdrop close it;
// focus moves in and back; page scroll locks while open.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHANGE, DRAWER, countItems, useCart } from "@/lib/cart";
import { usePresence } from "@/lib/use-presence";
import { CloseIcon } from "../Icons";
import { CartList, OtherPair } from "./CartList";
import { CartSummary } from "./CartSummary";

export function CartDrawer() {
  const items = useCart();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const back = useRef<Element | null>(null);

  useEffect(() => {
    const onOpen = () => { back.current = document.activeElement; setOpen(true); };
    const onChange = (e: Event) => { if ((e as CustomEvent).detail?.added && !location.pathname.startsWith("/carrito")) onOpen(); };
    window.addEventListener(DRAWER, onOpen);
    window.addEventListener(CHANGE, onChange);
    return () => { window.removeEventListener(DRAWER, onOpen); window.removeEventListener(CHANGE, onChange); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      (back.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  const fx = usePresence(open);
  if (!fx.mounted) return null;
  const n = countItems(items);
  const close = () => setOpen(false);
  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" data-closing={fx.closing || undefined}>
      <div className="menu-scrim" onClick={close} />
      <div className="drawer-panel" ref={panel} tabIndex={-1}>
        <div className="drawer-head">
          <h2 id="drawer-title" className="drawer-title">Su carrito{n ? ` (${n})` : ""}</h2>
          <button type="button" className="icon-btn" aria-label="Cerrar carrito" onClick={close}><CloseIcon /></button>
        </div>
        {items.length ? (
          <>
            <div className="drawer-body">
              <CartList onNavigate={close} />
              <OtherPair onNavigate={close} />
            </div>
            <div className="drawer-foot">
              <CartSummary />
              <Link href="/checkout" className="btn btn-primary btn-block" onClick={close}>Continuar con el pedido</Link>
              <Link href="/carrito" className="btn-tertiary drawer-alt" onClick={close}>Ver el carrito</Link>
            </div>
          </>
        ) : (
          <div className="drawer-empty">
            <p className="h3">Su carrito está vacío</p>
            <p className="muted">Escoja sus lentes y aquí los va a ver.</p>
            <Link href="/lentes" className="btn btn-primary" onClick={close}>Ver lentes</Link>
          </div>
        )}
      </div>
    </div>
  );
}
