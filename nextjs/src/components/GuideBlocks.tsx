// Shared blocks for the SEO content pages: a section (h2 + paragraphs, list, steps, table), the related-links grid
// and the closing WhatsApp band. Used by GuidePage, ShapePage and the copy under the category grids.
import Link from "next/link";
import type { GuideSection } from "@/data/guides";
import { PAGE_LABELS } from "@/data/guides";
import { Button } from "./Button";
import { ArrowIcon, WaIcon } from "./Icons";
import { Rich } from "./Rich";

export function GuideBlock({ s, level = 2 }: { s: GuideSection; level?: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <section id={s.id} aria-labelledby={`h-${s.id}`} className="guide-sec">
      <H id={`h-${s.id}`}>{s.h2}</H>
      {s.p?.map((t, i) => <p key={i}><Rich text={t} /></p>)}
      {s.list && <ul>{s.list.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>}
      {s.steps && <ol className="timeline">{s.steps.map((t) => <li key={t.h}><strong>{t.h}</strong><span><Rich text={t.p} /></span></li>)}</ol>}
      {s.table && (
        <div className="guide-table-wrap">
          <table className="guide-table">
            <caption className="sr-only">{s.table.caption}</caption>
            <thead><tr>{s.table.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
            <tbody>{s.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody>
          </table>
        </div>
      )}
      {s.after?.map((t, i) => <p key={`a${i}`}><Rich text={t} /></p>)}
    </section>
  );
}

export function RelatedLinks({ paths, title = "Siga leyendo" }: { paths: string[]; title?: string }) {
  return (
    <nav className="related" aria-labelledby="h-related">
      <h2 id="h-related" className="h2-sm">{title}</h2>
      <ul className="related-grid">
        {paths.map((p) => {
          const l = PAGE_LABELS[p] ?? { label: p, blurb: "" };
          return (
            <li key={p}>
              <Link href={p} className="related-card">
                <strong>{l.label}</strong>
                <span className="small muted">{l.blurb}</span>
                <ArrowIcon size={18} className="related-go" />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function GuideBand({ title, text, msg, label, place }: { title: string; text: string; msg: string; label: string; place: string }) {
  return (
    <section className="band" aria-labelledby="h-band">
      <div className="wrap band-inner">
        <h2 id="h-band">{title}</h2>
        <p>{text}</p>
        <div className="band-actions">
          <Button wa={{ msg, place }} variant="primary-light"><WaIcon size={18} /> {label}</Button>
          <Button href="/lentes" variant="tertiary-light">Ver los lentes</Button>
        </div>
      </div>
    </section>
  );
}
