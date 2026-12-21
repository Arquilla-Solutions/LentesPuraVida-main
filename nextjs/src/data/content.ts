// Home copy, reused from the Astro site (../src/data/*.ts, ../src/pages/*.astro) with the Next.js copy
// rules applied: usted, "lentes", laboratorio óptico certificado, no tracking promise, no same-day promise.
import { CR_PROVINCES, EXAM_DISCOUNT, FREE_SHIP, REVIEWS_LABEL, STORE_RATING, ratingText } from "@/lib/site";
export { REVIEWS, type Review } from "./reviews";

// Delivery time, the one figure used everywhere (confirmed 2026-12-18). Also in src/lib/server/email.ts.
export const DELIVERY = "1 a 3 semanas (7 a 21 días)";

export type TrustIcon = "star" | "award" | "lab" | "truck" | "wallet" | "chat" | "shield";
/** Trust badges under the hero: a line icon, a bold line and a short second line each. */
export const TRUST_ITEMS: { icon: TrustIcon; text: string; sub: string }[] = [
  { icon: "star", text: `${ratingText(STORE_RATING.score)} de 5 en opiniones`, sub: REVIEWS_LABEL },
  { icon: "award", text: "Hecho en EE.UU.", sub: "Con su receta exacta" },
  { icon: "lab", text: "Receta revisada", sub: "Laboratorio óptico certificado" },
  { icon: "truck", text: "Entrega en 1 a 3 semanas", sub: "A las 7 provincias" },
  { icon: "wallet", text: "Pago por SINPE Móvil", sub: "o transferencia" },
  { icon: "chat", text: "Soporte por WhatsApp", sub: "Le atiende una persona" },
];
/** Same icons next to the buy button and in the cart. "Garantía de fábrica" is what /envios-y-garantia backs. */
export const TRUST_BUY: { icon: TrustIcon; text: string; sub: string }[] = [
  { icon: "wallet", text: "Pago por SINPE Móvil o transferencia", sub: "Solo cuando ya tiene el precio total." },
  { icon: "truck", text: "Entrega en 1 a 3 semanas", sub: "A las 7 provincias de Costa Rica." },
  { icon: "chat", text: "Soporte por WhatsApp", sub: "Le atiende una persona, antes y después del pedido." },
  { icon: "shield", text: "Garantía de fábrica", sub: "Si llegan con un defecto, se los reemplazamos sin costo." },
];

export interface Step { h: string; p: string }
export const STEPS: Step[] = [
  { h: "Escoja sus lentes", p: "Modelo y color. El precio que ve es sin graduación: $30 o $45." },
  { h: "Escoja el tipo de lente y mándenos su receta", p: "Escríbala al escoger sus lentes o mándenos una foto por WhatsApp." },
  { h: "Una persona le cotiza el total por WhatsApp", p: "Lentes, extras y envío, en un solo precio. Paga por SINPE Móvil o transferencia cuando esté de acuerdo." },
];

export interface LensOption { h: string; p: string; tag?: string }
/** Coatings that are optional paid extras (never included for free), chosen when configuring the lenses. */
export const LENS_COATINGS: LensOption[] = [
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
    a: `Necesita la receta de un examen de la vista reciente. Hágase el examen donde usted confíe y después mándenos una foto de la receta por WhatsApp o escríbala al escoger sus lentes. Si nos manda el recibo del examen, le rebajamos hasta $${EXAM_DISCOUNT}.`,
  },
  {
    id: "precio",
    q: "¿El precio de la página es el precio final?",
    a: "No. El precio que ve en la página es sin graduación. Cada persona ve distinto, así que una persona de nuestro equipo revisa su receta a mano y la pasa al laboratorio óptico para cotizar los lentes graduados que usted necesita. Así le damos exactamente lo que sus ojos necesitan, con todo el cuidado. Le mandamos el precio total por WhatsApp antes de cobrar, y no se cobra nada antes.",
  },
  {
    id: "envio",
    q: "¿Hacen envíos a todo Costa Rica?",
    a: `Sí. Enviamos a las 7 provincias: ${provinces}. Su pedido llega en ${DELIVERY} a su casa, oficina o sucursal de Correos de Costa Rica. Coordinamos la entrega con usted por WhatsApp. El envío es gratis en pedidos de $${FREE_SHIP} o más.`,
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


// "Su cotización incluye" (same list as ../src/data/includes.ts). Change only with Sebastian's OK.
export const INCLUDES_TITLE = "Su cotización incluye";
export const INCLUDES: string[] = [
  "Lentes graduados hechos con su receta exacta",
  "Bolsita de microfibra",
  "Envío a su casa, en todo el país",
  "Ayuda por WhatsApp antes y después del pedido",
];
export const INCLUDES_EXTRAS_NOTE =
  "Los tratamientos (anti-rayones, protección UV, antirreflejo, filtro de luz azul, fotocromáticos, sol y lentes más delgados) son opcionales: se escogen con sus lentes y se cotizan aparte.";
/** The one "incluye" line next to "Escoger lentes" on product pages. */
export const PDP_INCLUDES = "Incluye bolsita de microfibra. Tratamientos como anti-rayones, protección UV o filtro de luz azul se eligen al configurar sus lentes.";

// The fit promise (../src/data/trust.ts FIT). No return window is promised.
export const FIT = [
  "Antes de pedirlos, revisamos con usted la receta, el color y la talla.",
  "Le acompañamos por WhatsApp hasta que sus lentes le queden bien.",
];

// What happens after "Confirmar pedido" (checkout and /pedido-recibido). No tracking promise.
export const NEXT_STEPS: { h: string; p: string }[] = [
  { h: "Una persona le cotiza el total por WhatsApp", p: "Revisamos su receta y le mandamos el precio completo: lentes, extras y envío." },
  { h: "Paga por SINPE Móvil o transferencia cuando esté de acuerdo", p: "Antes de eso no se cobra nada." },
  { h: "Pedimos sus lentes", p: `Con su receta exacta. Llegan en ${DELIVERY}.` },
  { h: "Coordinamos la entrega por WhatsApp", p: "En el mismo chat del pedido, a su casa, oficina o sucursal de Correos de Costa Rica." },
];

// The full FAQ for /como-funciona (../src/data/faq.ts ALL_FAQ, with the Next.js copy rules applied).
const EXTRA_FAQ: Record<string, FaqItem> = {
  foto: {
    id: "foto",
    q: "¿Cómo le tomo la foto a la receta?",
    a: "Con buena luz, sobre una mesa, con toda la hoja a la vista y sin reflejos. Que se lean bien los números de cada ojo (OD es el derecho y OI el izquierdo). Si tiene dudas, mándela igual y le confirmamos. También puede escribir los números al escoger sus lentes.",
  },
  tipos: {
    id: "tipos",
    q: "¿Hacen progresivos, bifocales o con filtro de luz azul?",
    a: "Sí. Hacemos monofocales, bifocales y progresivos. Los extras son opcionales: antirreflejo, filtro de luz azul, fotocromáticos (se oscurecen con el sol), polarizados y alto índice (más delgados). Le cotizamos cada combinación antes de pedirla.",
  },
  talla: {
    id: "talla",
    q: "¿Cómo sé si me van a quedar?",
    a: "Vea por dentro de la patilla de sus lentes actuales: traen tres números, por ejemplo 52-18-140 (lente, puente y patilla, en milímetros). Compárelos con las medidas de cada modelo. Si están a 2 mm o menos, le va a quedar parecido. Si no los encuentra, mándenos una foto y le ayudamos.",
  },
  dp: {
    id: "distancia-pupilar",
    q: "¿Qué es la distancia pupilar?",
    a: "Es la distancia entre el centro de una pupila y la otra, en milímetros. Se necesita para centrar bien los lentes. A veces viene en la receta; si no viene, le explicamos por WhatsApp cómo medirla en casa.",
  },
  promos: {
    id: "descuentos",
    q: "¿Tienen descuentos?",
    a: `Sí. El envío es gratis en pedidos de $${FREE_SHIP} o más, por ejemplo cuando pide lentes para varias personas de la familia. Y si nos manda el recibo de su examen de la vista, le rebajamos hasta $${EXAM_DISCOUNT}.`,
  },
};
/** Shipping questions: /envios-y-garantia and /preguntas-frecuentes. */
export const SHIP_FAQ: FaqItem[] = [
  { id: "todo-el-pais", q: "¿Envían lentes a todo Costa Rica?", a: `Sí. Enviamos a las 7 provincias: ${CR_PROVINCES.slice(0, -1).join(", ")} y ${CR_PROVINCES[CR_PROVINCES.length - 1]}. Igual a la ciudad que a la playa o la montaña, a su casa, oficina o sucursal de Correos de Costa Rica.` },
  { id: "cuanto-tarda", q: "¿Cuánto tardan en llegar los lentes?", a: `${DELIVERY[0].toUpperCase()}${DELIVERY.slice(1)}, contados desde que hacemos el pedido al laboratorio. Coordinamos la entrega con usted por WhatsApp.` },
  { id: "costo", q: "¿Cuánto cuesta el envío?", a: `El envío va incluido en el precio total que le cotizamos por WhatsApp. En pedidos de $${FREE_SHIP} o más, el envío es gratis.` },
  { id: "donde-va", q: "¿Cómo sé cuándo llegan mis lentes?", a: `Llegan en ${DELIVERY}. Coordinamos la entrega con usted por WhatsApp, en el mismo chat del pedido. Si tiene una duda en cualquier momento, escríbanos ahí.` },
  { id: "defecto", q: "¿Qué pasa si llegan con un defecto?", a: "Tienen garantía de fábrica: si llegan con un defecto de fabricación, se los reemplazamos sin costo. Escríbanos por WhatsApp con una foto del problema." },
];

const byId = (id: string) => HOME_FAQ.find((f) => f.id === id)!;
export const ALL_FAQ: FaqItem[] = [
  byId("receta"), EXTRA_FAQ.foto, byId("precio"), EXTRA_FAQ.tipos, EXTRA_FAQ.talla, EXTRA_FAQ.dp,
  byId("pago"), byId("envio"), byId("defecto"), byId("fabrica"), EXTRA_FAQ.promos,
];
export const STEPS_FULL: Step[] = [
  { h: "Escoja y agregue al carrito", p: "Modelo, color y tipo de lente. El precio que ve es sin graduación: $30 o $45." },
  { h: "Confirme con su receta", p: "Escríbala al escoger sus lentes o mándenos una foto por WhatsApp. ¿No tiene receta? Vea qué hacer más abajo." },
  { h: "Una persona le cotiza el total", p: "Por WhatsApp: lentes, extras y envío. Antes de cobrarle confirmamos receta, color, talla y monto." },
  { h: "Paga y se los enviamos", p: `Por SINPE Móvil o transferencia. Hacemos el pedido y llegan en ${DELIVERY} a su casa, oficina o sucursal de Correos de Costa Rica.` },
];

// /preguntas-frecuentes: every customer question in one place, grouped. Element ids stay unique across groups.
const FAQ_EXTRA: Record<string, FaqItem> = {
  incluye: {
    id: "incluye",
    q: "¿Qué incluye mi pedido?",
    a: "Sus lentes graduados, hechos con su receta exacta, y una bolsita de microfibra para guardarlos. El envío va dentro del precio total que le cotizamos por WhatsApp.",
  },
  tratamientos: {
    id: "tratamientos",
    q: "¿El antirreflejo o el filtro UV vienen incluidos?",
    a: "No. Antirreflejo, anti-rayones, filtro UV, filtro de luz azul y fotocromáticos son extras opcionales con costo. Usted escoge los que quiera al configurar sus lentes y se los cotizamos aparte, antes de cobrar.",
  },
};
const shipById = (id: string) => SHIP_FAQ.find((f) => f.id === id)!;
export const FAQ_GROUPS: { id: string; h: string; items: FaqItem[] }[] = [
  { id: "receta-y-pedido", h: "Receta y pedido", items: [byId("receta"), EXTRA_FAQ.foto, EXTRA_FAQ.talla, EXTRA_FAQ.dp] },
  { id: "precio-y-pago", h: "Precio y pago", items: [byId("precio"), FAQ_EXTRA.incluye, byId("pago"), EXTRA_FAQ.promos] },
  { id: "envios-y-entrega", h: "Envíos y entrega", items: [shipById("todo-el-pais"), shipById("cuanto-tarda"), shipById("costo"), shipById("donde-va")] },
  { id: "lentes-y-garantia", h: "Lentes, extras y garantía", items: [EXTRA_FAQ.tipos, FAQ_EXTRA.tratamientos, byId("fabrica"), byId("defecto")] },
];
