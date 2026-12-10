// Footer: brand line, link columns, contact, payment methods (SINPE Móvil, transferencia), legal row.
import Link from "next/link";
import { CATEGORIES, modelCount } from "@/lib/catalog";
import { STORE_RATING, WHATSAPP_DISPLAY, ratingText } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "./Button";
import { WaIcon } from "./Icons";

const COLS = [
  {
    title: "Lentes",
    links: [...CATEGORIES.map((c) => ({ href: c.path, label: c.label })), { href: "/lentes", label: `Todos los modelos (${modelCount})` }, { href: "/lentes-y-tratamientos", label: "Tipos de lentes y extras" }],
  },
  {
    title: "Ayuda",
    links: [{ href: "/como-funciona", label: "Cómo funciona" }, { href: "/envios-y-garantia", label: "Envíos y garantía" }, { href: "/carrito", label: "Su carrito" }],
  },
  {
    title: "La tienda",
    links: [{ href: "/sobre-nosotros", label: "Sobre nosotros" }, { href: "/privacidad", label: "Privacidad" }],
  },
];

export function Footer() {
  return (
    <footer className="site-footer" id="contacto">
      <div className="wrap">
        <div className="footer-grid">
          <div className="grid gap-4 content-start">
            <img src="/logo.svg" alt="Lentes Pura Vida" width={163} height={44} loading="lazy" />
            <p className="muted max-w-sm">Lentes recetados hechos en EE.UU. por un laboratorio óptico certificado, con envío a las 7 provincias de Costa Rica.</p>
            <p><span className="text-gold" aria-hidden="true">★★★★★</span> <strong>{ratingText(STORE_RATING.score)} de 5</strong> en opiniones de clientes</p>
            <a className="btn btn-secondary btn-sm justify-self-start" {...waProps({ msg: MESSAGES.general, place: "footer" })}>
              <WaIcon size={18} /> {WHATSAPP_DISPLAY}
            </a>
          </div>
          {COLS.map((col) => (
            <div key={col.title}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Lentes Pura Vida · Costa Rica</span>
          <span>Pago por SINPE Móvil o transferencia, cuando ya tiene el precio total</span>
          <span>Precios y disponibilidad sujetos a cambio</span>
        </div>
      </div>
    </footer>
  );
}
