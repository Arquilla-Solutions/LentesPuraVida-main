// Sticky header: static announcement line, logo, desktop nav, WhatsApp, cart placeholder, phone menu.
import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";
import { FREE_SHIP } from "@/lib/site";
import { MESSAGES, waHref } from "@/lib/whatsapp";
import { BagIcon, WaIcon } from "./Icons";
import { MobileMenu } from "./MobileMenu";

export const NAV = [
  { href: "/lentes", label: "Lentes" },
  ...CATEGORIES.map((c) => ({ href: c.path, label: c.label })),
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/lentes-y-tratamientos", label: "Tipos de lentes" },
];

export function Header() {
  return (
    <>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <p className="announce">
        <strong>Envío gratis</strong> en pedidos de ${FREE_SHIP} o más · A domicilio en todo Costa Rica
      </p>
      <header className="site-header">
        <div className="wrap site-header-inner">
          <Link href="/" className="site-logo" aria-label="Lentes Pura Vida, inicio">
            <img src="/logo.svg" alt="" width={126} height={34} />
          </Link>
          <nav className="site-nav" aria-label="Principal">
            {NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
          </nav>
          <div className="header-actions">
            <a className="btn btn-secondary btn-sm header-wa" href={waHref(MESSAGES.general)} target="_blank" rel="noopener">
              <WaIcon size={18} /> WhatsApp
            </a>
            {/* Cart placeholder: the cart drawer arrives in Phase 2. */}
            <Link href="/carrito" className="icon-btn" aria-label="Carrito, vacío">
              <BagIcon />
            </Link>
            <MobileMenu />
          </div>
        </div>
      </header>
    </>
  );
}
