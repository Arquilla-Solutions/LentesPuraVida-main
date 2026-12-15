"use client";
// Keeps an overlay (drawer, menu, sheet, lens panel) mounted for its close animation. `closing` is true for those
// few ms; the CSS plays the exit on [data-closing]. With reduced motion it unmounts at once.
import { useEffect, useState } from "react";

export const EXIT_MS = 160;

export function usePresence(open: boolean) {
  const [shown, setShown] = useState(open);
  useEffect(() => {
    if (open) { setShown(true); return; }
    if (!shown) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(false); return; }
    const t = setTimeout(() => setShown(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [open, shown]);
  return { mounted: open || shown, closing: !open && shown };
}
