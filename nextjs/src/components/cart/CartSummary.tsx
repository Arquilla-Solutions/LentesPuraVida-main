"use client";
// Frame subtotal only, with the line that a person quotes the full total by WhatsApp.
import { FREE_SHIP } from "@/lib/site";
import { countItems, frameSubtotal, money, useCart } from "@/lib/cart";

export function CartSummary() {
  const items = useCart();
  const n = countItems(items);
  return (
    <div className="sum">
      <div className="sum-row"><span>Subtotal <span className="muted">sin graduación ({n} {n === 1 ? "par" : "pares"})</span></span><strong className="num">{money(frameSubtotal(items))}</strong></div>
      <div className="sum-row sum-row--soft"><span>Lentes graduados y extras</span><span>Según su receta</span></div>
      <div className="sum-row sum-row--soft"><span>Envío</span><span>Gratis en pedidos de ${FREE_SHIP} o más</span></div>
      <p className="sum-note">Una persona le manda por WhatsApp el precio total: lentes, extras y envío. Aquí no se cobra nada.</p>
    </div>
  );
}
