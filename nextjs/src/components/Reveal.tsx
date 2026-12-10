// Fade-up on scroll, CSS only (globals.css) driven by one IntersectionObserver in SiteRuntime.
// Content is visible until that script runs, so nothing stays hidden if JavaScript fails;
// prefers-reduced-motion skips the effect.
import type { CSSProperties, ReactNode } from "react";

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <div data-reveal="" className={className} style={delay ? ({ "--d": `${Math.round(delay * 1000)}ms` } as CSSProperties) : undefined}>
      {children}
    </div>
  );
}
