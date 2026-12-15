// Header: promo bar, then one sticky row. Phone: menu, centered logo, WhatsApp and cart. Desktop: logo left,
// the centered menu with mega panels (MainNav), a small WhatsApp link and the cart on the right.
import Link from "next/link";
import { MENU, type MenuItem } from "@/lib/menu";
import { SHAPE_TILES } from "@/data/merch";
import { mainShot, pick } from "@/lib/catalog";
import { EXAM_DISCOUNT, FREE_SHIP, WHATSAPP_DISPLAY } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "./Button";
import { WaIcon } from "./Icons";
import { CartButton } from "./cart/CartButton";
import { MainNav } from "./MainNav";
import { MobileMenu } from "./MobileMenu";

const thumb = (slug: string, color?: string) => { const s = mainShot(pick(slug, color).color); return s.avifSm ?? s.avif; };

/** The menu with frame-only photos filled in: shape thumbnails and the "Todos los lentes" feature. */
function menuWithPhotos(): MenuItem[] {
  const byShape = Object.fromEntries(SHAPE_TILES.map((t) => [t.label, thumb(t.frame, t.color)]));
  return MENU.map((it) => ({
    ...it,
    groups: it.groups?.map((g) => (g.kind === "thumbs" ? { ...g, links: g.links.map((l) => ({ ...l, img: byShape[l.label] })) } : g)),
    feature: it.feature ? { ...it.feature, img: thumb("versus") } : undefined,
  }));
}

export function Header() {
  const menu = menuWithPhotos();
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
          <MobileMenu items={menu} />
          <Link href="/" className="site-logo" aria-label="Lentes Pura Vida, inicio">
            <img src="/logo.svg" alt="" width={126} height={34} />
          </Link>
          <MainNav items={menu} />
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
