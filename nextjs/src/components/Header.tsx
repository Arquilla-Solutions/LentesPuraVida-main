// Sticky header: static announcement line, logo, desktop nav, WhatsApp, cart placeholder, phone menu.
import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";
import { FREE_SHIP } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "./Button";
import { WaIcon } from "./Icons";
import { CartButton } from "./cart/CartButton";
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
            <a className="btn btn-secondary btn-sm header-wa" {...waProps({ msg: MESSAGES.general, place: "header" })}>
              <WaIcon size={18} /> WhatsApp
            </a>
            <CartButton />
            <MobileMenu />
          </div>
        </div>
      </header>
    </>
  );
}
