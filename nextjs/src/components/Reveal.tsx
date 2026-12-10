"use client";
// Fade-up on scroll with motion (LazyMotion keeps the bundle small). Honors prefers-reduced-motion:
// MotionConfig "user" drops the movement, and globals.css forces [data-reveal] visible for reduced motion
// and (via <noscript> in the layout) when JavaScript is off.
import { LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import type { ReactNode } from "react";

export function Reveal({ children, className, delay = 0, y = 18 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <m.div
          data-reveal=""
          className={className}
          initial={{ opacity: 0, y }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -8% 0px" }}
          transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay }}
        >
          {children}
        </m.div>
      </MotionConfig>
    </LazyMotion>
  );
}
