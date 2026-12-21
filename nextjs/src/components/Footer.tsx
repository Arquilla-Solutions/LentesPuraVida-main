// Airy footer on logo green (#06633C): white logo, brand line + gold-star rating, link columns (Comprar, Guías, Ayuda, La tienda,
// Contacto), a slim row of shape and lens-guide links, payment methods as text badges (SINPE Móvil, transferencia),
// and the trust line.
import Link from "next/link";
import { CATEGORIES, modelCount } from "@/lib/catalog";
import { REVIEWS_LABEL, STORE_RATING, WHATSAPP_DISPLAY, ratingText } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "./Button";
import { AwardIcon, LabIcon, WaIcon } from "./Icons";

const COLS = [
  {
    title: "Comprar",
    links: [
      ...CATEGORIES.map((c) => ({ href: c.path, label: `Lentes para ${c.label.toLowerCase()}`.replace("para unisex", "unisex") })),
      { href: "/lentes/ninos", label: "Lentes para niños" },
      { href: "/lentes", label: `Todos los lentes (${modelCount})` },
      { href: "/lentes?precio=30", label: "Lentes de $30" },
      { href: "/lentes?precio=45", label: "Lentes de $45" },
      { href: "/lentes-y-tratamientos", label: "Tipos de lentes y extras" },
    ],
  },
  {
    title: "Guías",
    links: [
      { href: "/guias/como-leer-su-receta", label: "Cómo leer su receta" },
      { href: "/guias/distancia-pupilar", label: "Distancia pupilar" },
      { href: "/guias/lentes-segun-su-cara", label: "Lentes según su cara" },
      { href: "/guias/precio-de-lentes-graduados-en-costa-rica", label: "Precio de lentes graduados" },
      { href: "/lentes-y-tratamientos/luz-azul", label: "Filtro de luz azul" },
      { href: "/lentes-y-tratamientos/progresivos", label: "Lentes progresivos" },
      { href: "/guias", label: "Todas las guías" },
    ],
  },
  {
    title: "Ayuda",
    links: [
      { href: "/como-funciona", label: "Cómo funciona" },
      { href: "/como-funciona#receta", label: "No tengo receta" },
      { href: "/preguntas-frecuentes", label: "Preguntas frecuentes" },
      { href: "/envios-y-garantia", label: "Envíos y garantía" },
      { href: "/carrito", label: "Su carrito" },
    ],
  },
  {
    title: "La tienda",
    links: [{ href: "/sobre-nosotros", label: "Sobre nosotros" }, { href: "/privacidad", label: "Privacidad" }],
  },
];

/** One slim row under the columns: the shape pages and lens guides that had no link from any page template. */
const MORE = [
  { href: "/lentes/forma/rectangulares", label: "Lentes rectangulares" },
  { href: "/lentes/forma/cuadrados", label: "Lentes cuadrados" },
  { href: "/lentes/forma/redondos", label: "Lentes redondos" },
  { href: "/lentes-y-tratamientos/alto-indice", label: "Lentes de alto índice" },
  { href: "/lentes-y-tratamientos/antirreflejo", label: "Antirreflejo" },
  { href: "/lentes-y-tratamientos/fotocromaticos", label: "Fotocromáticos" },
  { href: "/guias/materiales", label: "Materiales de lentes" },
];

export function Footer() {
  return (
    <footer className="site-footer" id="contacto">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <img src="/logo-white.svg" alt="Lentes Pura Vida" width={163} height={44} loading="lazy" />
            <p className="footer-tag">Lentes recetados para toda Costa Rica.</p>
            <p>Lentes recetados hechos en EE.UU. por un laboratorio óptico certificado, con envío a las 7 provincias de Costa Rica.</p>
            <p className="footer-rating"><span className="stars" aria-hidden="true">★★★★★</span> <strong>{ratingText(STORE_RATING.score)} de 5</strong> · {REVIEWS_LABEL}</p>
          </div>
          {COLS.map((col) => (
            <div key={col.title}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
          <div className="footer-contact">
            <h2>Contacto</h2>
            <p className="footer-small">Le atiende una persona, por WhatsApp.</p>
            <a className="btn btn-on-dark btn-sm footer-wa" {...waProps({ msg: MESSAGES.general, place: "footer" })}>
              <WaIcon size={18} className="wa-on-dark" /> {WHATSAPP_DISPLAY}
            </a>
            <h2 className="mt-6">Formas de pago</h2>
            <p className="pay-badges"><span>SINPE Móvil</span><span>Transferencia</span></p>
            <p className="footer-small">Paga cuando ya tiene el precio total.</p>
          </div>
        </div>
        <nav aria-label="Más lentes y guías">
          <ul className="footer-more">{MORE.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
        </nav>
        <div className="footer-trust">
          <span><AwardIcon size={22} /> Hecho en EE.UU.</span>
          <span><LabIcon size={22} /> Laboratorio óptico certificado</span>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Lentes Pura Vida · Costa Rica</span>
          <span>Precios y disponibilidad sujetos a cambio</span>
        </div>
      </div>
    </footer>
  );
}
