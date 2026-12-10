// Button hierarchy: primary (filled navy, one per screen), secondary (outline), tertiary (text link).
import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "primary-light" | "secondary" | "tertiary" | "tertiary-light";
const CLS: Record<Variant, string> = {
  primary: "btn btn-primary",
  "primary-light": "btn btn-primary btn-primary--light",
  secondary: "btn btn-secondary",
  tertiary: "btn-tertiary",
  "tertiary-light": "btn-tertiary btn-tertiary--light",
};

export function Button({ href, variant = "primary", size, block, className = "", children, external }: {
  href: string; variant?: Variant; size?: "sm"; block?: "always" | "phone"; className?: string; children: ReactNode; external?: boolean;
}) {
  const cls = [CLS[variant], size === "sm" && "btn-sm", block === "always" && "btn-block", block === "phone" && "btn-block-phone", className].filter(Boolean).join(" ");
  if (external || href.startsWith("http")) {
    return <a className={cls} href={href} target="_blank" rel="noopener">{children}</a>;
  }
  return <Link className={cls} href={href}>{children}</Link>;
}
