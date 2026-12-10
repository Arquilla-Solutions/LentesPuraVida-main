// FAQ accordion on native <details>: works without JavaScript, keyboard and screen-reader friendly.
import type { FaqItem } from "@/data/content";
import { PlusIcon } from "./Icons";

export function Faq({ items, openFirst = true }: { items: FaqItem[]; openFirst?: boolean }) {
  return (
    <div className="faq">
      {items.map((f, i) => (
        <details key={f.id} id={f.id} open={openFirst && i === 0}>
          <summary>
            <span>{f.q}</span>
            <span className="faq-icon" aria-hidden="true"><PlusIcon size={16} /></span>
          </summary>
          <p className="faq-a">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
