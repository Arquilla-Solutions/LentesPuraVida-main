"use client";
// Cart drawer host: opens from the header bag and after "Agregar al carrito", lazy-loading the drawer body
// on first open so pages that never open the cart do not download CartList, OtherPair, or store.ts.
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { CHANGE, DRAWER } from "@/lib/cart";
import { usePresence } from "@/lib/use-presence";

const CartDrawerBody = lazy(() => import("./CartDrawerBody"));

export function CartDrawer() {
  const [open, setOpen] = useState(false);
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
  return (
    <Suspense fallback={null}>
      <CartDrawerBody closing={fx.closing} onClose={() => setOpen(false)} />
    </Suspense>
  );
}
