"use client";
// The interactive part of ProductCard: which color is previewed. Everything works as plain links without JavaScript.
import Link from "next/link";
import { useState } from "react";
import type { Shot } from "@/lib/catalog";
import { FramePhoto } from "./FramePhoto";

export interface CardColor { name: string; slug: string; sw: string; shot: Shot; alt: string }

export function CardView({ slug, name, price, colors, badge, eager, sizes }: {
  slug: string; name: string; price: number; colors: CardColor[]; badge?: string; eager?: boolean; sizes: string;
}) {
  const [ci, setCi] = useState(0);
  const c = colors[ci];
  const href = `/lentes/${slug}${ci > 0 ? `?color=${c.slug}` : ""}`;
  return (
    <article className="pc">
      <Link href={href} className="pc-media" tabIndex={-1} aria-hidden="true">
        {badge && <span className="pc-badge">{badge}</span>}
        <FramePhoto key={c.slug} shot={c.shot} alt={c.alt} sizes={sizes} eager={eager && ci === 0} />
      </Link>
      <div className="pc-row">
        <h3 className="pc-name"><Link href={href}>{name}</Link></h3>
        <span className="pc-price num">${price}</span>
      </div>
      <div className="pc-swatches" role="radiogroup" aria-label={`Colores de ${name}`}>
        {colors.map((x, i) => (
          <button key={x.slug} type="button" role="radio" aria-checked={i === ci} aria-label={x.name} title={x.name}
            className={`pc-sw${i === ci ? " is-on" : ""}`} onClick={() => setCi(i)}>
            <span style={{ background: x.sw }} />
          </button>
        ))}
        <span className="pc-color-name">{c.name}</span>
      </div>
      <Link href={href} className="pc-cta" aria-label={`Escoger lentes ${name}`}>Escoger lentes</Link>
    </article>
  );
}
