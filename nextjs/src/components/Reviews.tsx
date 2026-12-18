// Store reviews (the approved testimonials in src/data/reviews.ts, never invented ones). ReviewHead = the compact
// "4,9 + stars + label" row; ReviewSummary = the big score with rating bars (product pages); ReviewGrid = cards
// in a 3-column grid (home); ReviewList = cards split by hairlines (product pages).
import { REVIEWS } from "@/data/content";
import { RATING_BREAKDOWN, REVIEWS_LABEL, STORE_RATING, ratingText } from "@/lib/site";

const Stars = ({ label }: { label?: string }) =>
  label ? <span className="stars" role="img" aria-label={label}>★★★★★</span> : <span className="stars" aria-hidden="true">★★★★★</span>;

export function ReviewHead() {
  return (
    <p className="rv-head">
      <strong className="num">{ratingText(STORE_RATING.score)}</strong>
      <Stars />
      <span className="muted">{REVIEWS_LABEL}</span>
    </p>
  );
}

export function ReviewSummary() {
  return (
    <div className="rv-sum">
      <div className="rv-score">
        <p className="rv-big num">{ratingText(STORE_RATING.score)}</p>
        <Stars label={`${ratingText(STORE_RATING.score)} de 5 estrellas`} />
        <p className="muted">Basado en {REVIEWS_LABEL.toLowerCase()} de nuestros clientes</p>
      </div>
      <ul className="rv-bars" aria-label="Opiniones por estrellas">
        {RATING_BREAKDOWN.map((pct, i) => (
          <li key={i}>
            <span className="rv-bar-k">{5 - i} {i === 4 ? "estrella" : "estrellas"}</span>
            <span className="rv-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
            <span className="rv-bar-v num">{pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Review({ r }: { r: (typeof REVIEWS)[number] }) {
  return (
    <figure className="rv-card">
      <Stars label="5 de 5 estrellas" />
      <blockquote>{r.quote}</blockquote>
      <figcaption><strong>{r.name}</strong> <span className="muted">{r.meta}</span></figcaption>
    </figure>
  );
}

export const ReviewGrid = ({ count = REVIEWS.length }: { count?: number }) => (
  <div className="rv-grid">{REVIEWS.slice(0, count).map((r) => <Review key={r.name} r={r} />)}</div>
);
export const ReviewList = () => (
  <div className="rv-list">{REVIEWS.map((r) => <Review key={r.name} r={r} />)}</div>
);
