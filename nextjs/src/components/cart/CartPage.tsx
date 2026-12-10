"use client";
// /carrito: the cart lines with edit and undo, the second-pair nudge, and the summary.
import Link from "next/link";
import { useCart, useMounted } from "@/lib/cart";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "../Button";
import { CheckIcon, WaIcon } from "../Icons";
import { CartList } from "./CartList";
import { CartSummary } from "./CartSummary";
import { SecondPair } from "./SecondPair";

export function CartPage() {
  const items = useCart();
  const mounted = useMounted();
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
        <SecondPair />
      </div>
      <aside className="summary" aria-labelledby="h-sum">
        <h2 id="h-sum" className="summary-title">Resumen</h2>
        <CartSummary />
        <Link href="/checkout" className="btn btn-primary btn-block btn-lg">Continuar con el pedido</Link>
        <ul className="checks">
          <li><CheckIcon className="text-brand" /> No se cobra nada ahora</li>
          <li><CheckIcon className="text-brand" /> Paga por SINPE Móvil o transferencia, cuando esté de acuerdo</li>
        </ul>
        <a className="btn-tertiary" {...waProps({ msg: MESSAGES.general, place: "cart" })}><WaIcon size={18} /> ¿Dudas? Escríbanos</a>
      </aside>
    </div>
  );
}
