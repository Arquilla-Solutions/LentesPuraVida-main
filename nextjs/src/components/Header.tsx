// Header: a slim green promo bar (one line at every width: short labels under 640px), then one crisp white sticky row (72px on desktop). Phone: menu, centered logo, WhatsApp
// and cart. Desktop: logo left, the menu with 4-column mega panels (MainNav), a small WhatsApp link and the cart.
import Link from "next/link";
import { MENU } from "@/lib/menu";
import { EXAM_DISCOUNT, FREE_SHIP, WHATSAPP_DISPLAY } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "./Button";
import { WaIcon } from "./Icons";
import { CartButton } from "./cart/CartButton";
import { MainNav } from "./MainNav";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  return (
    <>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <div className="promo-bar">
        <p className="wrap promo-bar-inner">
          <Link href="/lentes" className="promo-1">
            <span className="pb-full"><strong>Envío gratis</strong> en pedidos de ${FREE_SHIP} o más</span>
            <span className="pb-short"><strong>Envío gratis</strong> en ${FREE_SHIP}+</span>
          </Link>
          <span className="promo-dot" aria-hidden="true">·</span>
          <Link href="/como-funciona#receta" className="promo-2">
            <span className="pb-full"><strong>${EXAM_DISCOUNT} de descuento</strong> en su examen de la vista</span>
            <span className="pb-short"><strong>${EXAM_DISCOUNT} menos</strong> en su examen</span>
          </Link>
        </p>
      </div>
      <header className="site-header">
        <div className="wrap site-header-inner">
          <MobileMenu items={MENU} />
          <Link href="/" className="site-logo" aria-label="Lentes Pura Vida, inicio">
            <img src="/logo.svg" alt="" width={126} height={34} />
          </Link>
          <MainNav items={MENU} />
          <div className="header-actions">
            <a className="header-wa" aria-label={`Escríbanos por WhatsApp, ${WHATSAPP_DISPLAY}`} {...waProps({ msg: MESSAGES.general, place: "header" })}>
              <WaIcon size={20} />
              <span className="header-wa-text">{WHATSAPP_DISPLAY}</span>
            </a>
            <CartButton />
          </div>
        </div>
      </header>
    </>
  );
}
