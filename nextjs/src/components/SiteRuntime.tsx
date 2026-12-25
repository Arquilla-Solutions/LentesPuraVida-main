"use client";
// Site-wide browser behavior, ported from ../src/layouts/BaseLayout.astro:
// 1. Ad source: utm_* / fbclid / gclid from the landing URL kept in sessionStorage ("lpv_src").
// 2. Quote links <a data-wa data-msg data-frame data-color data-place>: the href already opens WhatsApp;
//    on tap a reference code (and the ad source) is added to the message. Every tap is a Meta Contact event (eventID = the code).
// 3. Meta Pixel PageView (first load and every route change) and PostHog (src/lib/posthog.ts), loaded after the page is idle so they never delay the
//    first paint. PostHog also gets whatsapp_clicked on every quote-link tap. Neither ever runs under /admin.
// 4. Reveal on scroll (CSS + one IntersectionObserver; replaces the motion library). Elements already on
//    screen show at once; nothing hides until this runs; reduced motion skips it all.
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { captureBeacon, initPostHog, isAdminPath } from "@/lib/posthog";
import { initPixel, pageView, track } from "@/lib/tracking";

const REVEAL = "[data-reveal], .card-grid > *, .promos > *, .how > li, .steps > li, .lens-grid > li, .hub-grid > li, .related-grid > li, .treat-grid > *, .pdp-more > div";
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
const ABC = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const makeRef = () => {
  const b = new Uint8Array(4);
  crypto.getRandomValues(b);
  return "LPV-" + Array.from(b, (x) => ABC[x % ABC.length]).join("");
};
const readSrc = (): Record<string, string> => {
  try { return JSON.parse(sessionStorage.getItem("lpv_src") || "{}"); } catch { return {}; }
};

export function SiteRuntime() {
  const pathname = usePathname();
  const started = useRef(false);

  // Client-side navigation. The first PageView waits for the idle start below.
  useEffect(() => {
    if (started.current) pageView(pathname);
  }, [pathname]);

  // Once per visit: ad source, quote-link codes, Pixel.
  useEffect(() => {
    const src = readSrc();
    const q = new URLSearchParams(location.search);
    let hit = false;
    for (const k of KEYS) { const v = q.get(k); if (v) { src[k] = v.slice(0, k === "fbclid" || k === "gclid" ? 500 : 120); hit = true; } }
    if (hit) {
      src.landing = location.pathname;
      try { sessionStorage.setItem("lpv_src", JSON.stringify(src)); } catch {}
    }
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.<HTMLAnchorElement>("a[data-wa]");
      if (!a) return;
      const s = readSrc();
      const ref = makeRef();
      const tag = [ref, s.utm_source, s.utm_campaign, s.utm_content].filter(Boolean).join(" · ");
      const base = a.dataset.msg || "Hola, quiero cotizar unos lentes recetados.";
      const msg = base.includes("{ref}") ? base.replace("{ref}", tag) : `${base} (Ref: ${tag})`;
      a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
      const frame = a.dataset.frame;
      track("Contact", frame && a.dataset.slug
        ? { content_ids: [a.dataset.slug], content_name: frame, content_type: "product", value: Number(a.dataset.price) || 0, currency: "USD" }
        : { content_name: a.dataset.place || "whatsapp_cta", content_type: "product" }, ref);
      captureBeacon("whatsapp_clicked", {
        placement: a.dataset.place ?? "", frame: frame ?? "", slug: a.dataset.slug ?? "", page: location.pathname, ref,
        utm_source: s.utm_source, utm_medium: s.utm_medium, utm_campaign: s.utm_campaign, utm_content: s.utm_content,
      });
      window.dispatchEvent(new CustomEvent("lpv:quote", { detail: { ref, frame: frame ?? "", color: a.dataset.color ?? "", placement: a.dataset.place ?? "", page: location.pathname, ...s } }));
    };
    document.addEventListener("click", onClick, true);
    const idle = (cb: () => void) => ("requestIdleCallback" in window ? (window as any).requestIdleCallback(cb, { timeout: 4000 }) : setTimeout(cb, 2500));
    const start = () => idle(() => {
      if (isAdminPath(location.pathname)) return;
      initPixel();
      started.current = true;
      pageView(location.pathname);
      initPostHog().catch(() => {});
    });
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Every page: open the FAQ answer a link points at (/como-funciona#receta).
  useEffect(() => {
    const open = () => {
      const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (el instanceof HTMLDetailsElement) { el.open = true; el.scrollIntoView(); }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [pathname]);

  // Every page: reveal on scroll.
  // Sections ([data-reveal]) plus the cards and tiles in grids. Only elements below the first screen get .rv
  // (hidden until they scroll in), so nothing on screen blinks and later-rendered cards are never hidden.
  // Items in a row are staggered 50ms by their position in the row.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll<HTMLElement>(REVEAL).forEach((el) => {
      if (el.classList.contains("rv") || el.parentElement?.closest(".rv") || el.getBoundingClientRect().top < innerHeight) return;
      if (!el.hasAttribute("data-reveal")) {
        const top = el.offsetTop;
        let i = 0;
        for (let s = el.previousElementSibling as HTMLElement | null; s && s.offsetTop === top; s = s.previousElementSibling as HTMLElement | null) i++;
        el.style.setProperty("--d", `${Math.min(i, 5) * 50}ms`);
      }
      el.classList.add("rv");
      io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
