// One SEO content page (lens option, guide, or the Niños page) from src/data/guides.ts: breadcrumbs, h1, the
// answer-first paragraph, sections, FAQ, related links and a WhatsApp band. JSON-LD: BreadcrumbList, Article
// (or HowTo when the guide has steps to follow) and FAQPage.
import Link from "next/link";
import { faqJsonLd } from "@/data/content";
import { guideByPath } from "@/data/guides";
import { CATEGORIES, breadcrumbJsonLd } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { Button } from "./Button";
import { Faq } from "./Faq";
import { GuideBand, GuideBlock, RelatedLinks } from "./GuideBlocks";
import { WaIcon } from "./Icons";
import { JsonLd } from "./JsonLd";
import { plain } from "./Rich";

export function GuidePage({ path }: { path: string }) {
  const g = guideByPath(path);
  const url = `${SITE_URL}${g.path}`;
  const crumbs = [{ name: "Inicio", path: "/" }, g.parent, { name: g.crumb, path: g.path }];
  const place = `guia-${g.path.split("/").pop()}`;
  const howToSteps = g.howTo ? g.sections.find((s) => s.id === g.howTo!.stepsFrom)?.steps ?? [] : [];
  const main = g.howTo
    ? {
        "@context": "https://schema.org",
        "@type": "HowTo",
        "@id": `${url}#howto`,
        name: g.howTo.name,
        description: g.answer,
        inLanguage: "es-CR",
        totalTime: g.howTo.totalTime,
        tool: g.howTo.tools.map((name) => ({ "@type": "HowToTool", name })),
        step: howToSteps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.h, text: plain(s.p), url: `${url}#${g.howTo!.stepsFrom}` })),
      }
    : null;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: g.h1,
    description: g.description,
    inLanguage: "es-CR",
    datePublished: g.updated,
    dateModified: g.updated,
    image: `${SITE_URL}/og-image.png`,
    url,
    mainEntityOfPage: url,
    author: { "@id": `${SITE_URL}/#business` },
    publisher: { "@id": `${SITE_URL}/#business` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: g.crumb,
  };
  const jsonLd = [breadcrumbJsonLd(SITE_URL, crumbs), article, ...(main ? [main] : []), faqJsonLd(g.faq)];
  const isCategory = g.path.startsWith("/lentes/");

  return (
    <>
      <header className="wrap page-intro">
        <nav className="crumbs" aria-label="Ruta">
          <ol>{crumbs.map((c, i) => <li key={c.path}>{i < crumbs.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>)}</ol>
        </nav>
        <div className="page-head">
          <h1>{g.h1}</h1>
        </div>
        <p className="answer">{g.answer}</p>
        {isCategory && (
          <nav className="chips mt-4" aria-label="Categorías">
            <Link href="/lentes" className="chip">Todos</Link>
            {CATEGORIES.map((c) => <Link key={c.id} href={c.path} className="chip">{c.label}</Link>)}
            <Link href="/lentes/ninos" className="chip" aria-current="page">Niños</Link>
          </nav>
        )}
        {g.notice && (
          <div className="notice mt-4">
            <p>{g.notice}</p>
            <Button wa={{ msg: g.cta.msg, place: `${place}-aviso` }} size="sm"><WaIcon size={18} className="wa-on-dark" /> {g.cta.label}</Button>
          </div>
        )}
      </header>
      <div className="wrap guide">
        <article className="guide-body">
          {g.sections.map((s) => <GuideBlock key={s.id} s={s} />)}
        </article>
        <aside className="guide-side" aria-label="En esta página">
          <p className="small"><strong>En esta página</strong></p>
          <ul className="legal-toc">
            {g.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.h2}</a></li>)}
            <li><a href="#preguntas">Preguntas frecuentes</a></li>
          </ul>
          <Button wa={{ msg: g.cta.msg, place: `${place}-lateral` }} size="sm" block="always"><WaIcon size={18} className="wa-on-dark" /> {g.cta.label}</Button>
          {!isCategory && <Button href="/lentes" variant="tertiary">Ver los lentes</Button>}
        </aside>
      </div>
      <section className="section section--cream" aria-labelledby="preguntas">
        <div className="wrap faq-grid">
          <div className="grid gap-3 content-start">
            <h2 id="preguntas">Preguntas frecuentes</h2>
            <p className="lead">Toque una pregunta para ver la respuesta.</p>
          </div>
          <Faq items={g.faq} openFirst={false} />
        </div>
      </section>
      <div className="wrap section">
        <RelatedLinks paths={g.related} />
      </div>
      <GuideBand
        title={isCategory ? "¿Necesita lentes para su hijo?" : "¿Tiene una duda? Pregúntenos"}
        text="Le responde una persona por WhatsApp. Le ayudamos a escoger y le cotizamos el total con su receta."
        msg={g.cta.msg}
        label={g.cta.label}
        place={`${place}-banda`}
      />
      <JsonLd data={jsonLd} />
    </>
  );
}
