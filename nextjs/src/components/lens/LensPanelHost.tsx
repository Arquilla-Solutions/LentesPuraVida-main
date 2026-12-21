"use client";
// Mounted once in the layout. Listens for openLensPanel() and loads the panel code on the first open, so pages
// without a lens choice never download it. Focus goes back to the button that opened it.
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { LENS_EVENT, type LensTarget } from "@/lib/lens-panel";
import { capture } from "@/lib/posthog";
import { usePresence } from "@/lib/use-presence";

const LensPanel = lazy(() => import("./LensPanel"));

export function LensPanelHost() {
  const [target, setTarget] = useState<LensTarget | null>(null);
  const [n, setN] = useState(0);
  const back = useRef<Element | null>(null);
  useEffect(() => {
    const on = (e: Event) => {
      back.current = document.activeElement;
      const t = (e as CustomEvent<LensTarget>).detail;
      capture("lens_builder_started", { slug: t.slug, frame: t.name, editing: !!t.itemId });
      setTarget(t);
      setN((x) => x + 1);
    };
    window.addEventListener(LENS_EVENT, on);
    return () => window.removeEventListener(LENS_EVENT, on);
  }, []);
  // The last target stays rendered for the close animation.
  const last = useRef<LensTarget | null>(null);
  if (target) last.current = target;
  const fx = usePresence(target !== null);
  if (!fx.mounted || !last.current) return null;
  const close = () => {
    setTarget(null);
    (back.current as HTMLElement | null)?.focus?.({ preventScroll: true });
  };
  return <Suspense fallback={null}><LensPanel key={n} target={last.current} onClose={close} closing={fx.closing} /></Suspense>;
}
