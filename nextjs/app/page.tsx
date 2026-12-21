// Home, consumer-first (Warby-like rhythm, white and cool-gray sections): editorial hero -> favorite models + categories
// -> how it works (3 steps) -> savings vs the local óptica (with the $10 exam and free shipping tiles) -> reviews
// -> FAQ. The hero photo and promo tiles come from src/data/merch.ts (Pexels people photos kept, Sebastian 2026-12-15).
import Link from "next/link";
import { preload } from "react-dom";
import { Faq } from "@/components/Faq";
import { ArrowIcon, AwardIcon, CheckIcon, TruckIcon, WaIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { MerchPhoto } from "@/components/MerchPhoto";
import { ProductCard } from "@/components/ProductCard";
import { Reviews } from "@/components/Reviews";
import { waProps } from "@/components/Button";
import { BANNERS, PEOPLE, PROMO_TILES } from "@/data/merch";
import { HOME_FAQ, faqJsonLd } from "@/data/content";
import { FRAMES, homeFavorites, modelCount } from "@/lib/catalog";
import { EXAM_DISCOUNT, FREE_SHIP, SITE_URL, STORE_RATING, ratingText } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { HOME_URL, OG_BASE } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Lentes recetados online en Costa Rica | Lentes Pura Vida" },
  description: "Lentes recetados con envío a toda Costa Rica, hasta 60% menos que en la óptica. Escoja el modelo, mándenos su receta y le cotizamos el total por WhatsApp.",
  // No `alternates` here: vinext (like Next) always writes the root URL without its slash. The canonical and hreflang
  // links are rendered below with HOME_URL instead; React hoists them into <head>.
  openGraph: { ...OG_BASE, url: "/", title: "Lentes recetados hasta 60% menos que en la óptica", description: "Lentes recetados hechos en EE.UU., con envío a toda Costa Rica. Le cotizamos por WhatsApp." },
};

const FAVORITES = homeFavorites(6);
const CARD_SIZES = "(min-width: 1240px) 380px, (min-width: 900px) 30vw, 46vw";
const CATEGORY_LINKS = [
  { href: "/lentes/mujer", label: "Mujer" },
  { href: "/lentes/hombre", label: "Hombre" },
  { href: "/lentes/unisex", label: "Unisex" },
  { href: "/lentes?lente=sol", label: "Lentes de sol" },
  { href: "/lentes?precio=30", label: "Lentes de $30" },
];
const HOW = [
  { h: "Escoja sus lentes", p: "Modelo y color. El precio que ve es sin graduación: $30 o $45." },
  { h: "Mándenos su receta o foto por WhatsApp", p: "O escríbala al escoger sus lentes. Una persona la revisa con cuidado." },
  { h: "Confirme el precio y recíbalos en su casa", p: "Paga por SINPE Móvil o transferencia cuando esté de acuerdo. Entregamos en 1 a 3 semanas en todo Costa Rica." },
];
const minCompare = (price: number) => Math.min(...FRAMES.filter((f) => f.price === price).map((f) => f.comparePrice));
const SAVINGS = [30, 45].filter((p) => FRAMES.some((f) => f.price === p)).map((p) => ({ ours: p, theirs: minCompare(p) }));

const homeJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/#catalog`,
    name: "Lentes recetados en Costa Rica",
    url: `${SITE_URL}/`,
    inLanguage: "es-CR",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#business` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: FRAMES.length,
      itemListElement: FRAMES.map((f, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/lentes/${f.slug}`, name: `Lentes ${f.name}` })),
    },
  },
  faqJsonLd(HOME_FAQ),
];

const HERO_SIZES = "(min-width: 1240px) 620px, (min-width: 900px) 50vw, 100vw";

export default function Home() {
  // The hero photo is the LCP image: preload the AVIF set at high priority.
  const hero = BANNERS[0];
  const first = hero.personPhoto;
  if (first) preload(`/people/${first}-800.avif`, { as: "image", type: "image/avif", fetchPriority: "high", imageSrcSet: PEOPLE[first].widths.map((w) => `/people/${first}-${w}.avif ${w}w`).join(", "), imageSizes: HERO_SIZES });
  return (
    <>
      <link rel="canonical" href={HOME_URL} />
      <link rel="alternate" hrefLang="es-CR" href={HOME_URL} />
      <link rel="alternate" hrefLang="x-default" href={HOME_URL} />
      {/* 1. Editorial hero */}
      <section className="home-hero" aria-labelledby="h-hero">
        <div className="wrap home-hero-grid">
          <div className="home-hero-copy">
            <h1 id="h-hero">Lentes recetados hasta 60% menos que en la óptica</h1>
            <p className="home-hero-lead">Escoja el modelo que le guste, mándenos su receta y una persona le cotiza el total por WhatsApp. Se los enviamos a su casa, en toda Costa Rica.</p>
            <div className="home-hero-ctas">
              <Link className="btn btn-primary btn-lg btn-pill" href="/lentes">Ver todos los lentes</Link>
              <Link className="btn btn-secondary btn-lg btn-pill" href="/como-funciona">Cómo funciona</Link>
            </div>
            <ul className="home-trust">
              <li><span className="home-trust-ic stars" aria-hidden="true">★★★★★</span> <span className="home-trust-l"><strong className="num">{ratingText(STORE_RATING.score)}</strong> de 5</span></li>
              <li><AwardIcon size={20} className="home-trust-ic" /> <span className="home-trust-l">Hecho en EE.UU.</span></li>
              <li><TruckIcon size={20} className="home-trust-ic" /> <span className="home-trust-l"><span className="ht-full">Envío a toda Costa Rica</span><span className="ht-short">Envío nacional</span></span></li>
            </ul>
          </div>
          <div className="home-hero-art">
            <MerchPhoto img={hero} sizes={HERO_SIZES} eager priority />
          </div>
        </div>
      </section>

      {/* 2. Favorite models + categories */}
      <section className="section" aria-labelledby="h-fav">
        <div className="wrap">
          <div className="sec-head sec-head--row">
            <div>
              <h2 id="h-fav">Modelos favoritos</h2>
              <p className="sec-lead"><span className="nowrap">Nuestros modelos más buscados.</span> <span className="nowrap">Precio sin graduación.</span></p>
            </div>
            <Link className="btn btn-secondary btn-pill fav-all fav-all--top" href="/lentes">Ver todos los modelos</Link>
          </div>
          <div className="card-grid card-grid--3">{FAVORITES.map((f) => <ProductCard key={f.slug} frame={f} sizes={CARD_SIZES} />)}</div>
          <div className="fav-all-bottom"><Link className="btn btn-secondary btn-pill fav-all" href="/lentes">Ver todos los modelos</Link></div>
          <nav className="home-cats" aria-labelledby="h-cats">
            <h3 id="h-cats" className="home-cats-h">Explorar por categoría</h3>
            <ul>{CATEGORY_LINKS.map((c) => <li key={c.href}><Link href={c.href}>{c.label} <ArrowIcon size={18} /></Link></li>)}</ul>
          </nav>
        </div>
      </section>

      {/* 3. How it works */}
      <section className="section section--gray" id="como-funciona" aria-labelledby="h-how">
        <div className="wrap">
          <div className="sec-head sec-head--row">
            <div>
              <h2 id="h-how">Así de fácil, en 3 pasos</h2>
              <p className="sec-lead">Usted escoge aquí. Una persona le atiende por WhatsApp en cada paso.</p>
            </div>
            <Link className="btn-tertiary" href="/como-funciona">Ver cómo funciona</Link>
          </div>
          <ol className="how3">
            {HOW.map((s, i) => (
              <li key={s.h}>
                <span className="how3-n num" aria-hidden="true">{i + 1}</span>
                <h3>{s.h}</h3>
                <p className="muted">{s.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Savings vs the local óptica */}
      <section className="section" aria-labelledby="h-save">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="h-save">Ahorro frente a la óptica local</h2>
            <p className="sec-lead">El mismo estilo, por mucho menos. Los lentes graduados se cotizan aparte, según su receta.</p>
          </div>
          <div className="save">
            <div className="save-table" role="table" aria-label="Precio de los lentes sin graduación">
              <div className="save-row save-row--head" role="row">
                <span role="columnheader"><span className="save-full">Lentes sin graduación</span><span className="save-short">Sin graduación</span></span>
                <span role="columnheader"><span className="save-full">Lentes Pura Vida</span><span className="save-short">Pura Vida</span></span>
                <span role="columnheader"><span className="save-full">Óptica local</span><span className="save-short">Óptica</span></span>
              </div>
              {SAVINGS.map((s) => (
                <div key={s.ours} className="save-row" role="row">
                  <span role="cell">Modelos de ${s.ours}</span>
                  <span role="cell" className="save-ours num">${s.ours}</span>
                  <span role="cell" className="save-theirs num">desde ${s.theirs}+</span>
                </div>
              ))}
            </div>
            <ul className="save-perks">
              <li><CheckIcon className="text-brand" /> <span><strong>Hecho en EE.UU.</strong> en un laboratorio óptico certificado</span></li>
              <li><CheckIcon className="text-brand" /> <span><strong>${EXAM_DISCOUNT} de descuento</strong> en su examen de la vista</span></li>
              <li><CheckIcon className="text-brand" /> <span><strong>Envío gratis</strong> en pedidos de ${FREE_SHIP}+</span></li>
              <li><CheckIcon className="text-brand" /> <span><strong>Precio total por WhatsApp</strong> antes de cobrar</span></li>
            </ul>
          </div>
          <div className="promos">
            {PROMO_TILES.map((p) => (
              <div key={p.title} className="promo">
                <div className="promo-art"><MerchPhoto img={p} alt="" sizes="(min-width: 900px) 280px, 40vw" /></div>
                <div className="promo-copy">
                  <p className="promo-kicker">{p.kicker}</p>
                  <h3 className="promo-title">{p.title}</h3>
                  <p>{p.text}</p>
                  {p.wa ? (
                    <a className="btn-tertiary" {...waProps({ msg: MESSAGES[p.wa], place: "home-promo" })}><WaIcon size={18} /> {p.cta}</a>
                  ) : (
                    <Link className="btn-tertiary" href={p.href!}>{p.cta} <ArrowIcon size={18} /></Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Reviews */}
      <section className="section section--gray section--reviews" aria-labelledby="h-voices">
        <div className="wrap"><Reviews headingId="h-voices" /></div>
      </section>

      {/* 6. FAQ */}
      <section className="section" aria-labelledby="h-faq">
        <div className="wrap faq-grid" id="preguntas">
          <div className="sec-head">
            <h2 id="h-faq">Preguntas frecuentes</h2>
            <p className="sec-lead">¿Otra duda? <a className="btn-tertiary" {...waProps({ msg: MESSAGES.general, place: "home-faq" })}>Escríbanos por WhatsApp</a></p>
            <p className="sec-lead"><Link className="btn-tertiary" href="/lentes">Ver los {modelCount} modelos</Link></p>
          </div>
          <Faq items={HOME_FAQ} />
        </div>
      </section>

      <JsonLd data={homeJsonLd} />
    </>
  );
}
