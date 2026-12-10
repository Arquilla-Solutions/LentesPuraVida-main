// Button hierarchy: primary (filled navy, one per screen), secondary (outline), tertiary (text link).
// `wa` makes it a WhatsApp quote link: the href works with no JavaScript; SiteRuntime adds the LPV ref code on tap.
import Link from "next/link";
import type { ReactNode } from "react";
import { waHref } from "@/lib/whatsapp";

type Variant = "primary" | "primary-light" | "secondary" | "tertiary" | "tertiary-light";
const CLS: Record<Variant, string> = {
  primary: "btn btn-primary",
  "primary-light": "btn btn-primary btn-primary--light",
  secondary: "btn btn-secondary",
  tertiary: "btn-tertiary",
  "tertiary-light": "btn-tertiary btn-tertiary--light",
};

export interface WaData { msg: string; place: string; frame?: string; color?: string; slug?: string; price?: number }

/** Attributes for a WhatsApp quote link (also used by plain <a> elements). */
export const waProps = (w: WaData) => ({
  href: waHref(w.msg),
  target: "_blank",
  rel: "noopener",
  "data-wa": "",
  "data-msg": w.msg,
  "data-place": w.place,
  ...(w.frame ? { "data-frame": w.frame } : {}),
  ...(w.color ? { "data-color": w.color } : {}),
  ...(w.slug ? { "data-slug": w.slug } : {}),
  ...(w.price ? { "data-price": String(w.price) } : {}),
});

export function Button({ href, wa, variant = "primary", size, block, className = "", children }: {
  href?: string; wa?: WaData; variant?: Variant; size?: "sm" | "lg"; block?: "always" | "phone"; className?: string; children: ReactNode;
}) {
  const cls = [CLS[variant], size === "sm" && "btn-sm", size === "lg" && "btn-lg", block === "always" && "btn-block", block === "phone" && "btn-block-phone", className].filter(Boolean).join(" ");
  if (wa) return <a className={cls} {...waProps(wa)}>{children}</a>;
  if (!href) return null;
  if (href.startsWith("http")) return <a className={cls} href={href} target="_blank" rel="noopener">{children}</a>;
  return <Link className={cls} href={href}>{children}</Link>;
}
