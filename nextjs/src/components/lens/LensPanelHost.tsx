"use client";
// Mounted once in the layout. Listens for openLensPanel() and loads the panel code on the first open, so pages
// without a lens choice never download it. Focus goes back to the button that opened it.
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { LENS_EVENT, type LensTarget } from "@/lib/lens-panel";

const LensPanel = lazy(() => import("./LensPanel"));

export function LensPanelHost() {
  const [target, setTarget] = useState<LensTarget | null>(null);
  const [n, setN] = useState(0);
  const back = useRef<Element | null>(null);
  useEffect(() => {
    const on = (e: Event) => {
      back.current = document.activeElement;
      setTarget((e as CustomEvent<LensTarget>).detail);
      setN((x) => x + 1);
    };
    window.addEventListener(LENS_EVENT, on);
    return () => window.removeEventListener(LENS_EVENT, on);
  }, []);
  if (!target) return null;
  const close = () => {
    setTarget(null);
    (back.current as HTMLElement | null)?.focus?.({ preventScroll: true });
  };
  return <Suspense fallback={null}><LensPanel key={n} target={target} onClose={close} /></Suspense>;
}
