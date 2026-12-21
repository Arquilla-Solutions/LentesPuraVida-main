"use client";
// The cart lines (drawer and /carrito): thumbnail, name, color, lens choices, a short receta line, frame price,
// quantity, "Editar lentes" (reopens the lens panel with this pair's choices) and Quitar with a 7-second Deshacer.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RxText, keepDots } from "../RxText";
import { MAX_QTY, describeLens, describeRx, money, removeItem, restoreItem, thumbOf, updateItem, useCart, type CartItem } from "@/lib/cart";
import { openLensPanel } from "@/lib/lens-panel";
import { capture } from "@/lib/posthog";

export const editLenses = (i: CartItem) =>
  openLensPanel({ slug: i.slug, name: i.name, price: i.price, colors: i.colors, color: i.color, itemId: i.id, lens: i.lens, extras: i.extras, rx: i.rx });

export function CartList({ onNavigate }: { onNavigate?: () => void }) {
  const items = useCart();
  const [undo, setUndo] = useState<{ item: CartItem; at: number } | null>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (undo) undoRef.current?.focus(); }, [undo]);

  const remove = (i: CartItem, at: number) => {
    removeItem(i.id);
    capture("cart_item_removed", { slug: i.slug, frame: i.name, lens_type: i.lens, qty: i.qty });
    setUndo({ item: i, at });
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setUndo(null), 7000);
  };

  return (
    <>
      <ul className="ci-list">
        {items.map((i, n) => (
          <li key={i.id} className="ci">
            <Link href={`/lentes/${i.slug}`} className="ci-img" tabIndex={-1} aria-hidden="true" onClick={onNavigate}>
              {thumbOf(i) && <img src={thumbOf(i)} alt="" width={160} height={80} loading="lazy" decoding="async" />}
            </Link>
            <div className="ci-body">
              <div className="ci-top">
                <Link className="ci-name" href={`/lentes/${i.slug}`} onClick={onNavigate}>Lentes {i.name}</Link>
                <span className="ci-price num">{money(i.price * i.qty)}</span>
              </div>
              <p className="ci-meta">{i.color}{i.qty > 1 ? ` · ${money(i.price)} c/u` : ""}</p>
              <p className="ci-quote">Sin graduación</p>
            </div>
            <dl className="ci-lens">
              <div><dt>Lentes</dt><dd>{keepDots(describeLens(i))}</dd></div>
              {i.lens !== "sinreceta" && <div><dt>Receta</dt><dd className="num ph-mask"><RxText text={describeRx(i)} /></dd></div>}
            </dl>
            <div className="ci-actions">
                <div className="qty" role="group" aria-label={`Cantidad de lentes ${i.name}`}>
                  <button type="button" className="qty-btn" aria-label="Uno menos" disabled={i.qty <= 1} onClick={() => updateItem(i.id, { qty: i.qty - 1 })}>−</button>
                  <output className="qty-n" aria-live="polite">{i.qty}</output>
                  <button type="button" className="qty-btn" aria-label="Uno más" disabled={i.qty >= MAX_QTY} onClick={() => updateItem(i.id, { qty: i.qty + 1 })}>+</button>
                </div>
                <button type="button" className="ci-link" onClick={() => editLenses(i)}>Editar lentes</button>
                <button type="button" className="ci-link ci-link--soft" aria-label={`Quitar lentes ${i.name}`} onClick={() => remove(i, n)}>Quitar</button>
            </div>
          </li>
        ))}
      </ul>
      {undo && (
        <div className="cart-undo" role="status">
          <p>Quitamos los lentes {undo.item.name}.</p>
          <button ref={undoRef} type="button" className="ci-link" onClick={() => { restoreItem(undo.item, undo.at); setUndo(null); }}>Deshacer</button>
        </div>
      )}
    </>
  );
}

/** The one small "another pair" suggestion (no discount: the offer is OFF). */
export function OtherPair({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <p className="pair2">
      ¿Otro par para la casa o la familia? Cada par lleva su propia receta. <Link className="btn-tertiary" href="/lentes" onClick={onNavigate}>Ver lentes</Link>
    </p>
  );
}
