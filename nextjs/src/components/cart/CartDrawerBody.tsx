"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { countItems, useCart } from "@/lib/cart";
import { capture } from "@/lib/posthog";
import { CloseIcon } from "../Icons";
import { CartList, OtherPair } from "./CartList";
import { CartSummary } from "./CartSummary";

export default function CartDrawerBody({ closing, onClose }: { closing: boolean; onClose: () => void }) {
  const items = useCart();
  const panel = useRef<HTMLDivElement>(null);

  const n = countItems(items);
  useEffect(() => {
    panel.current?.focus();
    capture("cart_viewed", { pairs: n, where: "drawer" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" data-closing={closing || undefined}>
      <div className="menu-scrim" onClick={onClose} />
      <div className="drawer-panel" ref={panel} tabIndex={-1}>
        <div className="drawer-head">
          <h2 id="drawer-title" className="drawer-title">Su carrito{n ? ` (${n})` : ""}</h2>
          <button type="button" className="icon-btn" aria-label="Cerrar carrito" onClick={onClose}><CloseIcon /></button>
        </div>
        {items.length ? (
          <>
            <div className="drawer-body">
              <CartList onNavigate={onClose} />
              <OtherPair onNavigate={onClose} />
            </div>
            <div className="drawer-foot">
              <CartSummary />
              <Link href="/checkout" className="btn btn-primary btn-block" onClick={onClose}>Continuar con el pedido</Link>
              <Link href="/carrito" className="btn-tertiary drawer-alt" onClick={onClose}>Ver el carrito</Link>
            </div>
          </>
        ) : (
          <div className="drawer-empty">
            <p className="h3">Su carrito está vacío</p>
            <p className="muted">Escoja sus lentes y aquí los va a ver.</p>
            <Link href="/lentes" className="btn btn-primary" onClick={onClose}>Ver lentes</Link>
          </div>
        )}
      </div>
    </div>
  );
}
