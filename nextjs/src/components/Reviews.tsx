// Store reviews (the approved testimonials in src/data/reviews.ts, never invented ones), home and product pages.
// ReviewHead = the compact "4,9 + gold stars + Más de 1.000 opiniones" row (no rating bars). ReviewMarquee = one
// row of cards drifting slowly left to right with soft edge fades: pure CSS, the list is rendered twice (second
// copy aria-hidden) for a seamless loop. Pauses on hover, focus and touch hold; under reduced motion the copy is
// hidden and the row becomes a swipeable scroller (src/styles/redesign.css, "Reviews").
import { REVIEWS } from "@/data/content";
import { REVIEWS_LABEL, STORE_RATING, ratingText } from "@/lib/site";

const Stars = ({ label }: { label?: string }) =>
  label ? <span className="stars" role="img" aria-label={label}>★★★★★</span> : <span className="stars" aria-hidden="true">★★★★★</span>;

export function ReviewHead() {
  return (
    <p className="rv-head">
      <strong className="num">{ratingText(STORE_RATING.score)}</strong>
      <Stars label={`${ratingText(STORE_RATING.score)} de 5 estrellas`} />
      <span className="muted">{REVIEWS_LABEL}</span>
    </p>
  );
}

function Review({ r, hidden }: { r: (typeof REVIEWS)[number]; hidden?: boolean }) {
  return (
    <li className="rv-card">
      <figure>
        <Stars label={hidden ? undefined : "5 de 5 estrellas"} />
        <blockquote>{r.quote}</blockquote>
        <figcaption><strong>{r.name}</strong> <span className="muted">{r.meta}</span></figcaption>
      </figure>
    </li>
  );
}

export function ReviewMarquee() {
  return (
    <div className="rv-marquee" role="region" aria-label="Opiniones de clientes" tabIndex={0}>
      <div className="rv-track">
        <ul className="rv-set">{REVIEWS.map((r) => <Review key={r.name} r={r} />)}</ul>
        <ul className="rv-set rv-set--dup" aria-hidden="true">{REVIEWS.map((r) => <Review key={r.name} r={r} hidden />)}</ul>
      </div>
    </div>
  );
}

/** The whole block: title, rating row, marquee. `headingId` labels the section. */
export function Reviews({ headingId }: { headingId: string }) {
  return (
    <>
      <div className="sec-head sec-head--center rv-top">
        <h2 id={headingId}>Opiniones de clientes</h2>
        <ReviewHead />
      </div>
      <ReviewMarquee />
    </>
  );
}
