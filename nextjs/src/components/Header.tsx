// Retail header: promo bar, sticky main row (logo, WhatsApp, help, cart, phone menu), then the category row
// (one line on desktop, a swipeable row on phones).
import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";
import { EXAM_DISCOUNT, FREE_SHIP, WHATSAPP_DISPLAY } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "./Button";
import { HelpIcon, WaIcon } from "./Icons";
import { CartButton } from "./cart/CartButton";
import { MobileMenu } from "./MobileMenu";

export const NAV = [
  ...CATEGORIES.map((c) => ({ href: c.path, label: c.label })),
  { href: "/lentes", label: "Todos los lentes" },
  { href: "/lentes-y-tratamientos", label: "Tipos de lentes" },
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/envios-y-garantia", label: "Envíos y garantía" },
];

export function Header() {
  return (
    <>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <div className="promo-bar">
        <p className="wrap promo-bar-inner">
          <Link href="/lentes" className="promo-1"><strong>Envío gratis</strong> en pedidos de ${FREE_SHIP} o más</Link>
          <span className="promo-sep" aria-hidden="true" />
          <Link href="/como-funciona#receta" className="promo-2"><strong>Examen de la vista:</strong> le rebajamos ${EXAM_DISCOUNT}</Link>
        </p>
      </div>
      <header className="site-header">
        <div className="wrap site-header-inner">
          <Link href="/" className="site-logo" aria-label="Lentes Pura Vida, inicio">
            <img src="/logo.svg" alt="" width={126} height={34} />
          </Link>
          <p className="header-claim">Lentes recetados <strong>hasta 60% menos</strong> que en la óptica</p>
          <div className="header-actions">
            <a className="header-wa" aria-label={`Escríbanos por WhatsApp, ${WHATSAPP_DISPLAY}`} {...waProps({ msg: MESSAGES.general, place: "header" })}>
              <WaIcon size={22} />
              <span className="header-wa-text"><span>Escríbanos</span><strong>{WHATSAPP_DISPLAY}</strong></span>
            </a>
            <Link href="/como-funciona" className="icon-btn header-help" aria-label="Ayuda: cómo funciona"><HelpIcon size={24} /></Link>
            <CartButton />
            <MobileMenu />
          </div>
        </div>
      </header>
      <nav className="cat-nav" aria-label="Principal">
        <ul className="wrap cat-nav-list">
          {NAV.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}
        </ul>
      </nav>
    </>
  );
}
