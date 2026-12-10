// Home copy, reused from the Astro site (../src/data/*.ts, ../src/pages/*.astro) with the Next.js copy
// rules applied: usted, "lentes", laboratorio óptico certificado, no tracking promise, no same-day promise.
import { CR_PROVINCES, EXAM_DISCOUNT, FREE_SHIP, REVIEWS_LABEL, STORE_RATING, ratingText } from "@/lib/site";
export { REVIEWS, type Review } from "./reviews";

/** Trust strip: plain text, no icons. */
export const TRUST_ITEMS: string[] = [
  `${ratingText(STORE_RATING.score)} de 5 en opiniones`,
  REVIEWS_LABEL,
  "Hecho en EE.UU.",
  "Laboratorio óptico certificado",
  "Envío a todo el país",
  `Envío gratis desde $${FREE_SHIP}`,
];

export interface Step { h: string; p: string }
export const STEPS: Step[] = [
  { h: "Escoja sus lentes", p: "Modelo y color. El precio que ve es sin graduación: $30 o $45." },
  { h: "Escoja el tipo de lente y mándenos su receta", p: "Escríbala al confirmar el pedido o mándenos una foto por WhatsApp." },
  { h: "Una persona le cotiza el total por WhatsApp", p: "Lentes, extras y envío, en un solo precio. Paga por SINPE Móvil o transferencia cuando esté de acuerdo." },
];

export interface LensOption { h: string; p: string; tag?: string }
export const LENS_INCLUDED: LensOption[] = [
  { h: "Anti-rayones", p: "Protege el lente de los rayones del día a día." },
  { h: "Protección UV", p: "Bloquea los rayos ultravioleta del sol, que con los años dañan los ojos." },
];
export const LENS_OPTIONS: LensOption[] = [
  { h: "Antirreflejo", p: "Quita los reflejos de luces y pantallas. Se ve más claro de noche, por ejemplo manejando.", tag: "Para manejar" },
  { h: "Filtro de luz azul", p: "Reduce parte de la luz azul de celulares y computadoras. Muchas personas sienten la vista menos cansada.", tag: "Para pantallas" },
  { h: "Fotocromáticos", p: "Se oscurecen al sol y se aclaran bajo techo. Dentro del carro se oscurecen poco.", tag: "Para el sol" },
  { h: "Polarizados", p: "Lentes de sol con su graduación. Quitan el brillo del agua y de la carretera.", tag: "Para el sol" },
  { h: "Alto índice (más delgados)", p: "Con graduación alta, los lentes normales salen gruesos. Estos son más delgados y livianos.", tag: "Graduación alta" },
  { h: "Progresivos", p: "Lejos, media distancia y cerca en el mismo lente, sin línea. Lo usual después de los 40.", tag: "Después de los 40" },
];

export interface FaqItem { id: string; q: string; a: string }
const provinces = `${CR_PROVINCES.slice(0, -1).join(", ")} y ${CR_PROVINCES[CR_PROVINCES.length - 1]}`;
export const HOME_FAQ: FaqItem[] = [
  {
    id: "receta",
    q: "No tengo receta. ¿Qué hago?",
    a: `Necesita la receta de un examen de la vista reciente. Hágase el examen donde usted confíe y después mándenos una foto de la receta por WhatsApp o escríbala al confirmar el pedido. Si nos manda el recibo del examen, le rebajamos hasta $${EXAM_DISCOUNT}.`,
  },
  {
    id: "precio",
    q: "¿El precio incluye los lentes graduados?",
    a: "No. Los $30 o $45 son sin graduación. Los lentes graduados dependen de su receta y de los extras que escoja. Con su receta, una persona le manda el precio total por WhatsApp, sin paquetes cerrados.",
  },
  {
    id: "envio",
    q: "¿Hacen envíos a todo Costa Rica?",
    a: `Sí. Enviamos a las 7 provincias: ${provinces}. Su pedido llega en 10 a 14 días hábiles a su casa, oficina o sucursal de Correos de Costa Rica. Le avisamos cuando esté en camino. El envío es gratis en pedidos de $${FREE_SHIP} o más.`,
  },
  {
    id: "pago",
    q: "¿Cómo pago desde Costa Rica?",
    a: "Con SINPE Móvil o transferencia bancaria. Antes de cobrarle le confirmamos la receta, el color, la talla y el monto. Todo queda por escrito en su chat de WhatsApp.",
  },
  {
    id: "fabrica",
    q: "¿Quién hace los lentes?",
    a: "Un laboratorio óptico certificado en Estados Unidos. Cada par se hace con su receta exacta y pasa controles de calidad antes del envío.",
  },
  {
    id: "defecto",
    q: "¿Qué pasa si los lentes llegan con un defecto?",
    a: "Tienen garantía de fábrica. Si llegan con un defecto de fabricación, se los reemplazamos sin costo. Y antes de pedirlos revisamos con usted la talla y la receta.",
  },
];

export const faqJsonLd = (items: FaqItem[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
