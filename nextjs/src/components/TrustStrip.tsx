// Trust badges: one line icon (same size and stroke) + a short label each. TrustStrip = the centered row under
// the home banners (6 across on desktop, 2 x 3 on phones). TrustList = the compact list next to the buy button
// and in the cart. Wording lives in src/data/content.ts.
import { TRUST_BUY, TRUST_ITEMS, type TrustIcon } from "@/data/content";
import { AwardIcon, ChatIcon, LabIcon, ShieldIcon, StarLineIcon, TruckIcon, WalletIcon } from "./Icons";

const ICONS: Record<TrustIcon, typeof AwardIcon> = { star: StarLineIcon, award: AwardIcon, lab: LabIcon, truck: TruckIcon, wallet: WalletIcon, chat: ChatIcon, shield: ShieldIcon };

export function TrustStrip() {
  return (
    <div className="trust" aria-label="Por qué comprar aquí">
      <ul className="wrap">
        {TRUST_ITEMS.map((t) => {
          const Icon = ICONS[t.icon];
          return (
            <li key={t.text}>
              <span className="trust-icon"><Icon size={26} /></span>
              <span className="trust-text"><strong>{t.text}</strong><span>{t.sub}</span></span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TrustList({ compact }: { compact?: boolean }) {
  return (
    <ul className={`trust-list${compact ? " trust-list--compact" : ""}`}>
      {TRUST_BUY.map((t) => {
        const Icon = ICONS[t.icon];
        return (
          <li key={t.text}>
            <span className="trust-icon"><Icon size={22} /></span>
            <span><strong>{t.text}</strong>{!compact && <span>{t.sub}</span>}</span>
          </li>
        );
      })}
    </ul>
  );
}
