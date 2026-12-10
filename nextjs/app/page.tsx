// Home, retail layout (EyeBuyDirect-like): rotating promo banners -> trust badges -> quick links -> best sellers
// -> deals -> shop by shape -> by price -> categories -> promo tiles -> how it works -> reviews -> help + FAQ
// -> SEO text. Banners and tiles come from src/data/merch.ts (one list, ready for real model photos).
import Link from "next/link";
import { preload } from "react-dom";
import { Faq } from "@/components/Faq";
import { ArrowIcon, ChatIcon, HelpIcon, RxIcon, TruckIcon, WaIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { MerchPhoto } from "@/components/MerchPhoto";
import { ProductCard } from "@/components/ProductCard";
import { Rail } from "@/components/Rail";
import { TrustStrip } from "@/components/TrustStrip";
import { waProps } from "@/components/Button";
import { BANNERS, PEOPLE, CATEGORY_TILES, PRICE_TILES, PROMO_TILES, SHAPE_TILES } from "@/data/merch";
import { HOME_FAQ, REVIEWS, STEPS, faqJsonLd } from "@/data/content";
import { FRAMES, categoryById, modelCount, type Frame } from "@/lib/catalog";
import { REVIEWS_LABEL, SITE_URL, STORE_RATING, ratingText } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { OG_BASE, alternatesFor } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Lentes recetados en Costa Rica, hasta 60% menos | Lentes Pura Vida" },
  description: "Lentes recetados con envío a toda Costa Rica, hasta 60% menos que en la óptica. Escoja el modelo, mándenos su receta y le cotizamos el total por WhatsApp.",
  alternates: alternatesFor("/"),
  openGraph: { ...OG_BASE, url: "/", title: "Lentes recetados hasta 60% menos que en la óptica", description: "Lentes recetados hechos en EE.UU., con envío a toda Costa Rica. Le cotizamos por WhatsApp." },
};


// Best sellers: the frames the catalog data marks as popular. Deals: the $30 frames, then the $45 ones that
// are not in the first row, framed by the existing óptica comparison (no invented discounts).
const BEST = FRAMES.filter((f) => f.featured);
const DEALS = [...FRAMES.filter((f) => f.price === 30), ...FRAMES.filter((f) => f.price !== 30 && !f.featured)].slice(0, 12);
const CARD_SIZES = "(min-width: 1240px) 220px, (min-width: 900px) 20vw, 44vw";
const QUICK = [
  { href: "#mas-vendidos", label: "Favoritos" },
  { href: "#ofertas", label: "Mejores precios" },
  { href: "/lentes?precio=30", label: "Lentes de $30" },
  { href: "/lentes?material=metal", label: "Metal" },
  { href: "/lentes-y-tratamientos", label: "Luz azul y progresivos" },
  { href: "/como-funciona#receta", label: "No tengo receta" },
];
const HELP = [
  { href: "/como-funciona", label: "Cómo funciona", Icon: HelpIcon },
  { href: "/como-funciona#receta", label: "Su receta", Icon: RxIcon },
  { href: "/envios-y-garantia", label: "Envíos y garantía", Icon: TruckIcon },
];
const initials = (name: string) => name.replace(/^(Doña|Familia)\s+/, "").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

function ProductRow({ id, title, lead, frames, deal, more }: { id: string; title: string; lead: string; frames: Frame[]; deal?: boolean; more: { href: string; label: string } }) {
  return (
    <section className="shelf" id={id} aria-labelledby={`h-${id}`}>
      <div className="wrap">
        <div className="shelf-head">
          <h2 id={`h-${id}`}>{title}</h2>
          <p className="muted">{lead}</p>
        </div>
        <Rail label={title} className="rail--cards">
          {frames.map((f) => <ProductCard key={f.slug} frame={f} deal={deal} sizes={CARD_SIZES} />)}
        </Rail>
        <p className="shelf-more"><Link className="btn btn-secondary" href={more.href}>{more.label}</Link></p>
      </div>
    </section>
  );
}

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

const HERO_SIZES = "(min-width: 1240px) 680px, (min-width: 900px) 55vw, 100vw";

export default function Home() {
  // The first banner photo is the LCP image: preload the AVIF set at high priority.
  const first = BANNERS[0].personPhoto;
  if (first) preload(`/people/${first}-800.avif`, { as: "image", type: "image/avif", fetchPriority: "high", imageSrcSet: PEOPLE[first].widths.map((w) => `/people/${first}-${w}.avif ${w}w`).join(", "), imageSizes: HERO_SIZES });
  return (
    <>
      {/* 1. Rotating promo banners. The first slide holds the one h1 and the LCP image. */}
      <section className="hero" aria-label="Destacados">
        <div className="wrap hero-wrap">
          <Rail label="Promociones" className="rail--hero" autoplay={6500} dots itemLabel="diapositiva">
            {BANNERS.map((b, i) => (
              <div key={b.title} className={`slide tone-${b.tone}`}>
                <div className="slide-copy">
                  {i === 0 ? <h1 className="slide-title">{b.title}</h1> : <p className="slide-title">{b.title}</p>}
                  <p className="slide-text">{b.text}</p>
                  <Link className="btn btn-accent" href={b.href}>{b.cta} <ArrowIcon size={18} /></Link>
                </div>
                <div className="slide-art">
                  <MerchPhoto img={b} sizes={HERO_SIZES} eager={i === 0} priority={i === 0} />
                  {b.tag && <span className="slide-tag" aria-hidden="true">{b.tag}</span>}
                </div>
              </div>
            ))}
          </Rail>
        </div>
      </section>

      {/* 2. Trust badges */}
      <TrustStrip />

      {/* 3. Quick links */}
      <nav className="quick wrap" aria-label="Accesos rápidos">
        <ul>{QUICK.map((q) => <li key={q.href}><Link href={q.href}>{q.label}</Link></li>)}</ul>
      </nav>

      {/* 4 + 5. Product rows */}
      <ProductRow id="mas-vendidos" title="Favoritos" lead="Nuestros modelos favoritos. $30 o $45 sin graduación." frames={BEST} more={{ href: "/lentes", label: `Ver los ${modelCount} modelos` }} />
      <ProductRow id="ofertas" title="Mejores precios" lead="El mismo estilo que en la óptica, hasta 60% menos." frames={DEALS} deal more={{ href: "/lentes?orden=precio-asc", label: "Ver de menor a mayor precio" }} />

      {/* 6. Shop by shape and style */}
      <section className="shelf" aria-labelledby="h-shape">
        <div className="wrap">
          <div className="shelf-head"><h2 id="h-shape">Compre por forma</h2></div>
          <ul className="shapes">
            {SHAPE_TILES.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="shape">
                  <span className="shape-img"><MerchPhoto img={t} sizes="(min-width: 900px) 170px, 30vw" /></span>
                  <span className="shape-name">{t.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. By price */}
      <section className="shelf" aria-labelledby="h-price">
        <div className="wrap">
          <div className="shelf-head"><h2 id="h-price">Compre por precio</h2><p className="muted">Precio de los lentes sin graduación. Los lentes graduados se cotizan según su receta.</p></div>
          <ul className="offers">
            {PRICE_TILES.map((t) => (
              <li key={t.href} className="offer">
                <Link href={t.href} className={`offer-img tone-${t.tone}`} tabIndex={-1} aria-hidden="true">
                  <MerchPhoto img={t} alt="" sizes="(min-width: 900px) 360px, 80vw" />
                  <span className="offer-big">{t.big}</span>
                </Link>
                <h3>{t.title}</h3>
                <p className="muted">{t.text}</p>
                <Link className="btn btn-secondary" href={t.href}>{t.cta}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. Categories */}
      <section className="shelf" aria-labelledby="h-cats">
        <div className="wrap">
          <div className="shelf-head"><h2 id="h-cats">Lentes para cada quien</h2></div>
          <ul className="cats">
            {CATEGORY_TILES.map((t) => {
              const c = categoryById(t.id)!;
              return (
                <li key={t.id}>
                  <Link href={c.path} className={`cat-tile tone-${t.tone}`}>
                    <span className="cat-tile-img"><MerchPhoto img={t} alt="" sizes="(min-width: 900px) 380px, 80vw" /></span>
                    <span className="cat-tile-copy">
                      <span className="cat-tile-name">{c.label}</span>
                      <span className="cat-tile-text">{t.text}</span>
                      <span className="cat-tile-go">Ver lentes <ArrowIcon size={18} /></span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 9. Promo tiles: $10 exam, free shipping over $300 */}
      <section className="wrap promos" aria-label="Promociones">
        {PROMO_TILES.map((p) => (
          <div key={p.title} className={`promo tone-${p.tone}`}>
            <div className="promo-copy">
              <p className="promo-kicker">{p.kicker}</p>
              <h2 className="promo-title">{p.title}</h2>
              <p>{p.text}</p>
              {p.wa ? (
                <a className="btn btn-accent" {...waProps({ msg: MESSAGES[p.wa], place: "home-promo" })}><WaIcon size={18} className="wa-on-dark" /> {p.cta}</a>
              ) : (
                <Link className="btn btn-accent" href={p.href!}>{p.cta} <ArrowIcon size={18} /></Link>
              )}
            </div>
            <div className="promo-art"><MerchPhoto img={p} alt="" sizes="(min-width: 900px) 300px, 40vw" /></div>
          </div>
        ))}
      </section>

      {/* 10. How it works, compact */}
      <section className="shelf" id="como-funciona" aria-labelledby="h-how">
        <div className="wrap">
          <div className="shelf-head"><h2 id="h-how">Así de fácil es pedir sus lentes</h2><p className="muted">Usted escoge aquí. Una persona le atiende por WhatsApp en cada paso.</p></div>
          <ol className="how">
            {STEPS.map((s, i) => (
              <li key={s.h}>
                <span className="how-n num" aria-hidden="true">{i + 1}</span>
                <div><h3>{s.h}</h3><p className="muted">{s.p}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 11. Reviews */}
      <section className="shelf shelf--tint" aria-labelledby="h-voices">
        <div className="wrap">
          <div className="shelf-head">
            <h2 id="h-voices">Lo que dicen nuestros clientes</h2>
            <p className="voices-score">
              <strong className="num">{ratingText(STORE_RATING.score)}</strong>
              <span className="stars" aria-hidden="true">★★★★★</span>
              <span className="muted">{REVIEWS_LABEL}</span>
            </p>
          </div>
          <Rail label="Opiniones de clientes" className="rail--reviews">
            {REVIEWS.map((r) => (
              <figure key={r.name} className="review">
                <figcaption className="review-by">
                  <span className="review-avatar" aria-hidden="true">{initials(r.name)}</span>
                  <span><strong>{r.name}</strong><span>{r.meta}</span></span>
                </figcaption>
                <span className="stars" role="img" aria-label="5 de 5 estrellas">★★★★★</span>
                <blockquote>{r.quote}</blockquote>
              </figure>
            ))}
          </Rail>
        </div>
      </section>

      {/* 12. Help strip + FAQ */}
      <section className="shelf" aria-labelledby="h-help">
        <div className="wrap">
          <div className="shelf-head"><h2 id="h-help">¿Preguntas sobre sus lentes?</h2><p className="muted">Le explicamos cómo pedir, qué hacer con su receta y cómo llegan a su casa.</p></div>
          <ul className="help">
            {HELP.map(({ href, label, Icon }) => (
              <li key={href}><Link href={href}><span className="help-icon"><Icon size={30} /></span>{label}</Link></li>
            ))}
            <li><a {...waProps({ msg: MESSAGES.general, place: "home-help" })}><span className="help-icon"><ChatIcon size={30} /></span>Escríbanos por WhatsApp</a></li>
          </ul>
          <div className="faq-wrap" id="preguntas">
            <h3 id="h-faq" className="faq-h">Preguntas frecuentes</h3>
            <Faq items={HOME_FAQ} />
          </div>
        </div>
      </section>

      {/* 13. SEO text */}
      <section className="seo-text" aria-labelledby="h-seo">
        <div className="wrap">
          <h2 id="h-seo">Lentes recetados en línea, fácil y sin vueltas</h2>
          <p>
            En Lentes Pura Vida usted escoge sus lentes desde el celular, entre {modelCount} modelos de plástico y metal para{" "}
            <Link href="/lentes/mujer">mujer</Link>, <Link href="/lentes/hombre">hombre</Link> y <Link href="/lentes/unisex">unisex</Link>.
            Cada par se hace en un laboratorio óptico certificado en Estados Unidos con su receta exacta: visión sencilla, lectura o
            progresivos, con <Link href="/lentes-y-tratamientos">extras</Link> como antirreflejo, filtro de luz azul o fotocromáticos.
            Una persona le cotiza el total por WhatsApp, usted paga por SINPE Móvil o transferencia y se los enviamos a cualquiera de
            las 7 provincias. Llegan en 2 a 3 semanas y le avisamos cuando estén en camino. <Link href="/como-funciona">Vea cómo funciona</Link>.
          </p>
          <p className="mt-3">
            ¿Primera vez comprando lentes en línea? Vea <Link href="/guias/como-leer-su-receta">cómo leer su receta</Link>,{" "}
            <Link href="/guias/distancia-pupilar">cómo medir su distancia pupilar</Link> y{" "}
            <Link href="/guias/lentes-segun-su-cara">qué lentes le quedan según su cara</Link>. Compare lentes{" "}
            <Link href="/lentes/forma/rectangulares">rectangulares</Link>, <Link href="/lentes/forma/cuadrados">cuadrados</Link> y{" "}
            <Link href="/lentes/forma/redondos">redondos</Link>, conozca los <Link href="/lentes-y-tratamientos/progresivos">progresivos</Link>,
            los <Link href="/lentes-y-tratamientos/fotocromaticos">fotocromáticos</Link> y los{" "}
            <Link href="/lentes-y-tratamientos/lentes-de-sol-graduados">lentes de sol graduados</Link>, y lea cómo elegir{" "}
            <Link href="/lentes/ninos">lentes para niños</Link>. Todo en <Link href="/guias">nuestras guías</Link>.
          </p>
        </div>
      </section>

      <JsonLd data={homeJsonLd} />
    </>
  );
}
