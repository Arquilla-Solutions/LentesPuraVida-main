"use client";
// "¿Otro par para la casa, el carro o la familia?" (same picks as ../src/lib/upsell.ts). Casa and carro add a copy
// of the last pair (carro with polarizados); familia goes to the catalog. No discount: the offer is OFF.
import Link from "next/link";
import { addItem, useCart, withPolarized } from "@/lib/cart";

export function SecondPair({ onNavigate }: { onNavigate?: () => void }) {
  const items = useCart();
  const base = items[items.length - 1];
  if (!base) return null;
  const { id: _id, qty: _qty, ...rest } = base;
  const polarized = base.extras.includes("polarizados");
  return (
    <div className="pair2" role="group" aria-labelledby="pair2-title">
      <p className="pair2-title" id="pair2-title">¿Otro par para la casa, el carro o la familia?</p>
      <div className="pair2-picks">
        <button type="button" className="pair2-pick" onClick={() => addItem({ ...rest, extras: [...base.extras] })}>
          <strong>Para la casa</strong><span>Otro par igual de los {base.name}</span>
        </button>
        {!polarized && (
          <button type="button" className="pair2-pick" onClick={() => addItem({ ...rest, extras: withPolarized(base.extras) })}>
            <strong>Para el carro</strong><span>Los {base.name} polarizados, de sol con su graduación</span>
          </button>
        )}
        <Link className="pair2-pick" href="/lentes" onClick={onNavigate}>
          <strong>Para la familia</strong><span>Escoja otro modelo. Cada par puede llevar su propia receta.</span>
        </Link>
      </div>
    </div>
  );
}
