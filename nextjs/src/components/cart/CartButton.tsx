"use client";
// Header bag: opens the drawer (falls back to /carrito without JavaScript) and shows the number of pairs.
import { countItems, openDrawer, useCart } from "@/lib/cart";
import { BagIcon } from "../Icons";

export function CartButton() {
  const n = countItems(useCart());
  return (
    <a href="/carrito" className="icon-btn cart-btn" aria-label={n ? `Carrito, ${n} ${n === 1 ? "par" : "pares"}` : "Carrito, vacío"}
      onClick={(e) => { e.preventDefault(); openDrawer(); }}>
      <BagIcon />
      {n > 0 && <span className="cart-count num" aria-hidden="true">{n}</span>}
    </a>
  );
}
