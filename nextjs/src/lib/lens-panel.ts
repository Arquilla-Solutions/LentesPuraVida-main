// Opens the lens panel (src/components/lens/LensPanel.tsx) from anywhere: the product page's "Escoger lentes",
// the cart's "Editar lentes". The panel code loads on the first open (LensPanelHost), not with every page.
import type { CartColor, PairRx } from "./cart";

export const LENS_EVENT = "lpv:lens";
export interface LensTarget {
  slug: string;
  name: string;
  price: number;
  colors: CartColor[];
  color: string;
  /** Set when editing a cart line: the panel saves into it instead of adding a new one. */
  itemId?: string;
  lens?: string;
  extras?: string[];
  rx?: PairRx;
}

export const openLensPanel = (t: LensTarget) => window.dispatchEvent(new CustomEvent(LENS_EVENT, { detail: t }));
/** Starts downloading the panel code (call when idle on pages with an "Escoger lentes" button). */
export const preloadLensPanel = () => import("../components/lens/LensPanel");
