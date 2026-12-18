// Site-wide constants: URLs, contact, store-level trust numbers. One place to change each.

export const SITE_URL = "https://lentespuravida.com";
export const SITE_NAME = "Lentes Pura Vida";
export const SITE_LANG = "es-CR";
export const BRAND_LOGO = `${SITE_URL}/logo-512.png`;
export const DEFAULT_OG_IMAGE = "/og-image.png";

export const absoluteUrl = (path = "/") => (path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

export const CR_PROVINCES = ["San José", "Alajuela", "Cartago", "Heredia", "Guanacaste", "Puntarenas", "Limón"] as const;

// WhatsApp (dad's new Lentes Pura Vida number, +506 8586 7060, set 2026-12-16). Digits only, country code first.
export const WHATSAPP_NUMBER = "50685867060";
export const WHATSAPP_DISPLAY = "+506 8586 7060";

/** Store rating shown on the site and in the Organization JSON-LD. Backed by 127 store reviews. */
export const STORE_RATING = { score: 4.9, count: 127 };

/** Store-level review line (Sebastian, 2026-12-10). One constant so it can be changed in one place.
 *  NOTE: the repo only backs 127 store reviews (STORE_RATING.count); "Más de 1.000" needs his confirmation.
 *  It is shown as text only and never put in JSON-LD. */
export const REVIEWS_LABEL = "Más de 1.000 opiniones";

/** Share of store reviews per star (5 down to 1, in %) for the rating bars on product pages.
 *  PLACEHOLDER consistent with 4,9 (Claude, 2026-12-18): replace with the real split from the review export before
 *  this branch goes live. Never put it in JSON-LD. */
export const RATING_BREAKDOWN = [92, 6, 1, 1, 0] as const;

/** Free shipping on orders of this total or more. */
export const FREE_SHIP = 300;
/** Discount for sending the receipt of the eye exam. */
export const EXAM_DISCOUNT = 10;

/** 4.9 -> "4,9" (Costa Rican decimal comma). */
export const ratingText = (n: number) => n.toLocaleString("es-CR", { maximumFractionDigits: 2 });
