"use client";
// Frame subtotal only, one plain line that the lenses are quoted by WhatsApp, and the free shipping threshold.
import { FREE_SHIP } from "@/lib/site";
import { countItems, frameSubtotal, money, useCart } from "@/lib/cart";

export function CartSummary() {
  const items = useCart();
  const n = countItems(items);
  return (
    <div className="sum">
      <div className="sum-row"><span>Subtotal <span className="muted">({n} {n === 1 ? "par" : "pares"}, sin graduación)</span></span><strong className="num">{money(frameSubtotal(items))}</strong></div>
      <div className="sum-row sum-row--soft"><span>Lentes graduados</span><span>Se cotizan por WhatsApp</span></div>
      <div className="sum-row sum-row--soft"><span>Envío</span><span>Gratis desde ${FREE_SHIP}</span></div>
    </div>
  );
}
