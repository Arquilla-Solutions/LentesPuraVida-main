// Home: savings-led hero with frames -> trust -> categories -> favorites -> how it works -> lens options
// -> why it costs less -> exam promo -> testimonials -> FAQ -> final call. One h1, one primary per screen.
import Link from "next/link";
import { Button } from "@/components/Button";
import { Faq } from "@/components/Faq";
import { FramePhoto } from "@/components/FramePhoto";
import { ArrowIcon, CheckIcon, WaIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { Section, SectionHead } from "@/components/Section";
import { TrustStrip } from "@/components/TrustStrip";
import { HOME_FAQ, LENS_INCLUDED, LENS_OPTIONS, REVIEWS, STEPS, faqJsonLd } from "@/data/content";
import { CATEGORIES, FRAMES, featuredFrames, mainShot, modelCount, pick } from "@/lib/catalog";
import { EXAM_DISCOUNT, FREE_SHIP, REVIEWS_LABEL, SITE_URL, STORE_RATING, ratingText } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { OG_BASE } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Lentes recetados en Costa Rica, hasta 60% menos | Lentes Pura Vida" },
  description: "Lentes recetados con envío a toda Costa Rica, hasta 60% menos que en la óptica. Escoja el modelo, mándenos su receta y una persona le cotiza el total por WhatsApp.",
  alternates: { canonical: "/" },
  openGraph: { ...OG_BASE, url: "/", title: "Lentes recetados hasta 60% menos que en la óptica", description: "Lentes recetados hechos en EE.UU., con envío a toda Costa Rica. Le cotizamos por WhatsApp." },
};

// Hero flat lay: frame-only shots, one per spot. The center one is the LCP image.
const HERO_MAIN = pick("november", "tortoise");
const HERO_REST = [
  { ...pick("district", "matte-pink"), pos: "nw" },
  { ...pick("warren", "matte-navy"), pos: "ne" },
  { ...pick("milo", "mint"), pos: "sw" },
  { ...pick("versus", "clear"), pos: "se" },
];

// Category tiles: two frames composed on a tone, no people.
const TILES = [
  { cat: CATEGORIES[0], tone: "rose", a: pick("district", "matte-pink"), b: pick("milo", "yellow") },
  { cat: CATEGORIES[1], tone: "stone", a: pick("warren", "matte-navy"), b: pick("central", "black") },
  { cat: CATEGORIES[2], tone: "sage", a: pick("delaware", "tortoise"), b: pick("versus", "matte-green") },
];

const featured = featuredFrames(8);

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

export default function Home() {
  return (
    <>
      {/* 1. Hero */}
      <section className="hero" aria-labelledby="h-hero">
        <div className="wrap hero-grid">
          <div className="hero-stage" aria-hidden="false">
            {HERO_REST.map((h) => (
              <div key={h.frame.slug} className={`hero-frame hero-frame--${h.pos}`} aria-hidden="true">
                <FramePhoto shot={mainShot(h.color)} alt="" sizes="(min-width: 1024px) 240px, 40vw" eager />
              </div>
            ))}
            <div className="hero-frame hero-frame--main">
              <FramePhoto shot={mainShot(HERO_MAIN.color)} alt="Lentes November color carey junto a otros modelos" sizes="(min-width: 1024px) 420px, 66vw" eager priority />
            </div>
            <p className="hero-price" aria-hidden="true">
              <span>Desde</span> <strong className="num">$30</strong>
            </p>
          </div>
          <div className="hero-copy">
            <h1 id="h-hero">Lentes recetados hasta 60% menos que en la óptica.</h1>
            <p className="lead">Hechos en EE.UU. con su receta exacta y enviados a su casa. Usted escoge el estilo y una persona le cotiza el total por WhatsApp.</p>
            <div className="hero-actions">
              <Button href="/lentes" block="phone">
                Ver lentes <ArrowIcon size={18} />
              </Button>
              <Button wa={{ msg: MESSAGES.general, place: "home-hero" }} variant="tertiary">
                <WaIcon size={18} /> o cotice por WhatsApp
              </Button>
            </div>
            <p className="hero-note small muted">
              Desde <strong className="text-ink">$30</strong> sin graduación. En una óptica, unos lentes así cuestan desde $80.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Trust */}
      <TrustStrip />

      {/* 3. Shop by category */}
      <Section labelledBy="h-cats">
        <SectionHead id="h-cats" title="Busque por estilo" lead={`${modelCount} modelos de plástico y metal, en formas clásicas y modernas.`} />
        <ul className="tiles">
          {TILES.map((t, i) => (
            <li key={t.cat.id}>
              <Reveal delay={i * 0.08}>
                <Link href={t.cat.path} className={`tile tile--${t.tone}`}>
                  <div className="tile-art" aria-hidden="true">
                    <div className="tile-a"><FramePhoto shot={mainShot(t.a.color)} alt="" sizes="(min-width: 900px) 300px, 70vw" /></div>
                    <div className="tile-b"><FramePhoto shot={mainShot(t.b.color)} alt="" sizes="(min-width: 900px) 240px, 55vw" /></div>
                  </div>
                  <span className="tile-label">
                    <span className="tile-name">{t.cat.label}</span>
                    <span className="tile-go">Ver lentes <ArrowIcon size={18} /></span>
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      {/* 4. Favorites */}
      <Section tone="cream" id="catalogo" labelledBy="h-fav">
        <SectionHead
          id="h-fav"
          align="row"
          title="Modelos favoritos"
          lead="$30 o $45 sin graduación. Los lentes graduados se cotizan según su receta."
          action={<Button href="/lentes" variant="secondary" className="hide-phone">Ver los {modelCount} modelos</Button>}
        />
        <div className="card-grid">
          {featured.map((f) => <ProductCard key={f.slug} frame={f} />)}
        </div>
        <div className="mt-10 show-phone">
          <Button href="/lentes" variant="secondary" block="always">Ver los {modelCount} modelos</Button>
        </div>
      </Section>

      {/* 5. How it works */}
      <Section id="como-funciona" labelledBy="h-how">
        <SectionHead id="h-how" title="Así de fácil es pedir sus lentes" lead="Usted escoge aquí. Una persona le atiende por WhatsApp en cada paso." />
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.h}>
              <Reveal delay={i * 0.1} className="step">
                <span className="step-n num" aria-hidden="true">{i + 1}</span>
                <h3>{s.h}</h3>
                <p className="muted">{s.p}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <p className="steps-pay">
          <span>Paga solo cuando ya tiene el precio total:</span> <strong>SINPE Móvil</strong> <span aria-hidden="true">·</span> <strong>Transferencia</strong>
        </p>
      </Section>

      {/* 6. Lens options (no prices) */}
      <Section tone="cream" labelledBy="h-lens">
        <SectionHead
          id="h-lens"
          align="row"
          title="Lentes para lo que usted hace"
          lead="Todos vienen con anti-rayones y protección UV. Los extras son opcionales y se cotizan con su receta."
          action={<Button href="/lentes-y-tratamientos" variant="tertiary">Ver para qué sirve cada uno <ArrowIcon size={18} /></Button>}
        />
        <Reveal className="lens-included">
          {LENS_INCLUDED.map((l) => (
            <p key={l.h}><CheckIcon className="text-brand" /> <strong>{l.h}</strong> <span className="muted">incluido</span></p>
          ))}
        </Reveal>
        <ul className="lens-grid">
          {LENS_OPTIONS.map((l, i) => (
            <li key={l.h}>
              <Reveal delay={(i % 3) * 0.06} className="lens-card">
                {l.tag && <span className="lens-tag">{l.tag}</span>}
                <h3>{l.h}</h3>
                <p className="muted">{l.p}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      {/* 7. Why it costs less */}
      <Section labelledBy="h-save">
        <div className="save-grid">
          <Reveal className="grid gap-5 content-start">
            <h2 id="h-save">¿Por qué cuestan menos?</h2>
            <p className="lead">Sus lentes se hacen en un laboratorio óptico certificado en Estados Unidos, con su receta exacta. Sin local, sin vendedores a comisión, sin marcas de moda. Ese ahorro es suyo.</p>
            <ul className="perks">
              <li><CheckIcon className="text-brand" /> <span><strong>Hecho en EE.UU.</strong> en un laboratorio óptico certificado.</span></li>
              <li><CheckIcon className="text-brand" /> <span><strong>Envío gratis</strong> en pedidos de ${FREE_SHIP} o más.</span></li>
              <li><CheckIcon className="text-brand" /> <span><strong>Garantía de fábrica</strong> si llegan con un defecto.</span></li>
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <figure className="compare">
              <figcaption className="small muted">Precio sin graduación</figcaption>
              <div className="bar bar--them">
                <span className="bar-label">En una óptica local</span>
                <span className="bar-track"><span className="bar-fill" style={{ left: "66.7%", right: "0%" }} /></span>
                <strong className="bar-value num">$80 a $110+</strong>
              </div>
              <div className="bar bar--us">
                <span className="bar-label">En Lentes Pura Vida</span>
                <span className="bar-track"><span className="bar-fill" style={{ left: "25%", right: "62.5%" }} /></span>
                <strong className="bar-value num">$30 a $45</strong>
              </div>
              <div className="bar-axis small" aria-hidden="true"><span>$0</span><span>$60</span><span>$120</span></div>
              <p className="compare-save"><span className="badge badge--save">Hasta 60% menos</span></p>
              <p className="small muted">El precio que ve es sin graduación. Los lentes graduados se cotizan según su receta, sin paquetes cerrados.</p>
            </figure>
          </Reveal>
        </div>
      </Section>

      {/* 8. $10 exam promo */}
      <section className="wrap" aria-labelledby="h-exam">
        <Reveal className="exam">
          <p className="exam-amount num" aria-hidden="true">${EXAM_DISCOUNT}</p>
          <div className="grid gap-2">
            <h2 id="h-exam" className="exam-title">¿Se hizo el examen de la vista?</h2>
            <p className="muted">Mándenos el recibo del examen y le rebajamos hasta ${EXAM_DISCOUNT} de sus lentes.</p>
          </div>
          <Button wa={{ msg: MESSAGES.exam, place: "home-exam" }} variant="tertiary"><WaIcon size={18} /> Mandar el recibo</Button>
        </Reveal>
      </section>

      {/* 9. Testimonials */}
      <Section labelledBy="h-voices">
        <SectionHead
          id="h-voices"
          align="row"
          title="Lo que dicen nuestros clientes"
          action={
            <p className="voices-score">
              <span className="voices-num num">{ratingText(STORE_RATING.score)}</span>
              <span className="grid">
                <span className="text-gold" aria-hidden="true">★★★★★</span>
                <span className="small muted">{REVIEWS_LABEL}</span>
              </span>
            </p>
          }
        />
        <ul className="reviews">
          {REVIEWS.map((r, i) => (
            <li key={r.name}>
              <Reveal delay={(i % 3) * 0.06} className="review">
                <span className="text-gold small" role="img" aria-label="5 de 5 estrellas">★★★★★</span>
                <blockquote>“{r.quote}”</blockquote>
                <p className="review-by"><strong>{r.name}</strong><span>{r.meta}</span></p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      {/* 10. FAQ */}
      <Section tone="cream" labelledBy="h-faq">
        <div className="faq-grid">
          <SectionHead id="h-faq" title="Preguntas frecuentes" lead="Lo que más nos preguntan antes de pedir." />
          <Reveal><Faq items={HOME_FAQ} /></Reveal>
        </div>
      </Section>

      {/* 11. Final call: the one dark band */}
      <section className="band" aria-labelledby="h-band">
        <div className="wrap band-inner">
          <h2 id="h-band">Escoja sus lentes. Nosotros le cotizamos el resto.</h2>
          <p>{modelCount} modelos, hasta 60% menos que en la óptica. Sin compromiso: una persona le manda el precio total por WhatsApp.</p>
          <div className="band-actions">
            <Button href="/lentes" variant="primary-light">Ver lentes <ArrowIcon size={18} /></Button>
            <Button wa={{ msg: MESSAGES.general, place: "home-band" }} variant="tertiary-light">O escríbanos por WhatsApp</Button>
          </div>
        </div>
      </section>

      <JsonLd data={homeJsonLd} />
    </>
  );
}
