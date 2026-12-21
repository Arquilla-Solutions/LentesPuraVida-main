"use client";
// /carrito: the cart lines (lens choices, receta, Editar lentes, undo), one small "otro par" line, the summary.
import Link from "next/link";
import { useEffect } from "react";
import { countItems, useCart, useMounted } from "@/lib/cart";
import { capture } from "@/lib/posthog";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "../Button";
import { WaIcon } from "../Icons";
import { CartList, OtherPair } from "./CartList";
import { CartSummary } from "./CartSummary";

export function CartPage() {
  const items = useCart();
  const mounted = useMounted();
  useEffect(() => {
    if (mounted) capture("cart_viewed", { pairs: countItems(items), where: "page" });
  }, [mounted]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!mounted) return <div className="cart-wait" aria-busy="true" />;
  if (!items.length) {
    return (
      <div className="cart-empty">
        <p className="h3">Su carrito está vacío</p>
        <p className="muted">Escoja sus lentes y aquí los va a ver.</p>
        <Link href="/lentes" className="btn btn-primary">Ver lentes</Link>
      </div>
    );
  }
  return (
    <div className="cart-grid">
      <div>
        <CartList />
        <OtherPair />
      </div>
      <aside className="summary" aria-labelledby="h-sum">
        <h2 id="h-sum" className="summary-title">Resumen</h2>
        <CartSummary />
        <Link href="/checkout" className="btn btn-primary btn-block btn-lg">Continuar con el pedido</Link>
        <p className="small muted">No se cobra nada ahora.</p>
        <a className="btn-tertiary" {...waProps({ msg: MESSAGES.general, place: "cart" })}><WaIcon size={18} /> ¿Dudas? Escríbanos</a>
      </aside>
    </div>
  );
}
