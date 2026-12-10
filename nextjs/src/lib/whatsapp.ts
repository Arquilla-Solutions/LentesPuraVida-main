// Pre-written WhatsApp messages (same wording as ../src/lib/whatsapp.ts). Every link works with no JS.
// Phase 2 adds the LPV-XXXX reference code and UTM source on tap, as the Astro site does.
import { WHATSAPP_NUMBER } from "./site";

export const waHref = (message: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

export const quoteMessage = (frame?: string, color?: string) =>
  frame
    ? `Hola, me interesan los lentes ${frame}${color ? ` en color ${color}` : ""}. ¿Me ayudan a cotizarlos?`
    : "Hola, quiero cotizar unos lentes recetados.";

export const MESSAGES = {
  general: quoteMessage(),
  help: "Hola, no sé qué lentes me quedan bien. ¿Me ayudan a escoger?",
  noRx: "Hola, quiero unos lentes pero no tengo receta. ¿Cómo hago?",
  lensHelp: "Hola, tengo una consulta sobre qué tipo de lentes me conviene.",
  exam: "Hola, ya me hice el examen de la vista. ¿Cómo les mando el recibo para el descuento?",
} as const;
