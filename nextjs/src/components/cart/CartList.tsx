"use client";
// The cart lines (drawer and /carrito): thumbnail, name, color, lens, extras, frame price, quantity,
// Editar (color, lens type, extras) and Quitar with a 7-second Deshacer.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  MAX_QTY, describeExtras, describeLens, money, removeItem, restoreItem, thumbOf, updateItem, useCart, type CartItem,
} from "@/lib/cart";
import { LensPicker } from "./LensPicker";

function EditPanel({ item, onDone }: { item: CartItem; onDone: () => void }) {
  const [color, setColor] = useState(item.color);
  const [lens, setLens] = useState(item.lens);
  const [extras, setExtras] = useState(item.extras);
  return (
    <form
      className="ci-edit"
      aria-label={`Editar lentes ${item.name}`}
      onSubmit={(e) => { e.preventDefault(); updateItem(item.id, { color, lens, extras }); onDone(); }}
    >
      {item.colors.length > 1 && (
        <fieldset className="lp-fs">
          <legend className="lp-legend">Color: {color}</legend>
          <div className="sw-row">
            {item.colors.map((c) => (
              <label key={c.n} className="sw-pick" title={c.n}>
                <input type="radio" className="sr-only" name={`c-${item.id}`} checked={c.n === color} onChange={() => setColor(c.n)} />
                <span className="swatch swatch--lg" style={{ background: c.b }} aria-hidden="true" />
                <span className="sr-only">{c.n}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <LensPicker id={`e-${item.id}`} lens={lens} extras={extras} onLens={setLens} onExtras={setExtras} compact />
      <div className="ci-edit-actions">
        <button type="submit" className="btn btn-primary btn-sm">Guardar cambios</button>
        <button type="button" className="ci-link" onClick={onDone}>Cancelar</button>
      </div>
    </form>
  );
}

export function CartList({ onNavigate }: { onNavigate?: () => void }) {
  const items = useCart();
  const [open, setOpen] = useState<string | null>(null);
  const [undo, setUndo] = useState<{ item: CartItem; at: number } | null>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (undo) undoRef.current?.focus(); }, [undo]);

  const remove = (i: CartItem, at: number) => {
    removeItem(i.id);
    setOpen(null);
    setUndo({ item: i, at });
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setUndo(null), 7000);
  };

  return (
    <>
      <ul className="ci-list">
        {items.map((i, n) => {
          const extras = describeExtras(i);
          return (
            <li key={i.id} className="ci">
              <Link href={`/lentes/${i.slug}`} className="ci-img" tabIndex={-1} aria-hidden="true" onClick={onNavigate}>
                {thumbOf(i) && <img src={thumbOf(i)} alt="" width={160} height={80} loading="lazy" decoding="async" />}
              </Link>
              <div className="ci-body">
                <div className="ci-top">
                  <Link className="ci-name" href={`/lentes/${i.slug}`} onClick={onNavigate}>Lentes {i.name}</Link>
                  <span className="ci-price num">{money(i.price * i.qty)}</span>
                </div>
                <p className="ci-meta">{i.color} · {describeLens(i)}</p>
                {extras && <p className="ci-meta">Extras: {extras}</p>}
                <p className="ci-quote">{i.qty > 1 ? `${money(i.price)} c/u, sin graduación.` : "Sin graduación."} Los lentes se cotizan por WhatsApp.</p>
                <div className="ci-actions">
                  <div className="qty" role="group" aria-label={`Cantidad de lentes ${i.name}`}>
                    <button type="button" className="qty-btn" aria-label="Uno menos" disabled={i.qty <= 1} onClick={() => updateItem(i.id, { qty: i.qty - 1 })}>−</button>
                    <output className="qty-n" aria-live="polite">{i.qty}</output>
                    <button type="button" className="qty-btn" aria-label="Uno más" disabled={i.qty >= MAX_QTY} onClick={() => updateItem(i.id, { qty: i.qty + 1 })}>+</button>
                  </div>
                  <button type="button" className="ci-link" aria-expanded={open === i.id} onClick={() => setOpen(open === i.id ? null : i.id)}>Editar</button>
                  <button type="button" className="ci-link" aria-label={`Quitar lentes ${i.name}`} onClick={() => remove(i, n)}>Quitar</button>
                </div>
              </div>
              {open === i.id && <EditPanel item={i} onDone={() => setOpen(null)} />}
            </li>
          );
        })}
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
