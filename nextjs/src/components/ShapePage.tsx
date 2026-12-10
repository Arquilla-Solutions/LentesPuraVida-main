// /lentes/forma/<shape>: an indexable landing for a frame shape with 3+ frames. Breadcrumbs, h1 + intro, the
// frames as cards, a link to the full filter, short copy + FAQ. JSON-LD: CollectionPage with ItemList,
// BreadcrumbList, FAQPage.
import Link from "next/link";
import { faqJsonLd } from "@/data/content";
import { SHAPES } from "@/data/guides";
import { FRAMES, breadcrumbJsonLd, shapeGroup } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { Faq } from "./Faq";
import { GuideBand, GuideBlock, RelatedLinks } from "./GuideBlocks";
import { JsonLd } from "./JsonLd";
import { ProductCard } from "./ProductCard";

export function ShapePage({ id }: { id: string }) {
  const s = SHAPES.find((x) => x.id === id)!;
  const list = FRAMES.filter((f) => shapeGroup(f.shape) === s.group);
  const crumbs = [{ name: "Inicio", path: "/" }, { name: "Lentes", path: "/lentes" }, { name: s.group, path: s.path }];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: s.h1,
      description: s.description,
      url: `${SITE_URL}${s.path}`,
      inLanguage: "es-CR",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: list.length,
        itemListElement: list.map((f, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/lentes/${f.slug}`, name: `Lentes ${f.name}` })),
      },
    },
    breadcrumbJsonLd(SITE_URL, crumbs),
    faqJsonLd(s.faq),
  ];
  return (
    <>
      <div className="wrap page">
        <nav className="crumbs" aria-label="Ruta">
          <ol>{crumbs.map((c, i) => <li key={c.path}>{i < crumbs.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>)}</ol>
        </nav>
        <header className="page-head">
          <h1>{s.h1}</h1>
          <p className="lead">{s.intro} {list.length} modelos, $30 o $45 sin graduación; los lentes graduados se cotizan según su receta.</p>
        </header>
        <nav className="chips" aria-label="Formas">
          {SHAPES.map((x) => <Link key={x.id} href={x.path} className="chip" aria-current={x.id === s.id ? "page" : undefined}>{x.group}</Link>)}
          <Link href={`/lentes?forma=${s.id}`} className="chip">Filtrar por color y material</Link>
        </nav>
        <div className="card-grid card-grid--cat mt-6">{list.map((f, i) => <ProductCard key={f.slug} frame={f} eager={i < 2} />)}</div>
      </div>
      <section className="section section--cream" aria-label={`Sobre los ${s.h1.toLowerCase()}`}>
        <div className="wrap cat-copy-grid">
          <div className="guide-body">{s.sections.map((x) => <GuideBlock key={x.id} s={x} />)}</div>
          <div>
            <h2 id="preguntas" className="h2-sm mb-4">Preguntas frecuentes</h2>
            <Faq items={s.faq} openFirst={false} />
          </div>
        </div>
      </section>
      <div className="wrap section">
        <RelatedLinks paths={["/guias/lentes-segun-su-cara", "/guias/materiales", "/lentes-y-tratamientos", "/lentes/unisex"]} title="Le puede servir" />
      </div>
      <GuideBand title="¿No sabe cuáles le quedan?" text="Mándenos una foto de frente o los números de la patilla de sus lentes actuales y le recomendamos modelos." msg="Hola, no sé qué lentes me quedan. ¿Me ayudan a escoger?" label="Pedir ayuda por WhatsApp" place={`forma-${s.id}`} />
      <JsonLd data={jsonLd} />
    </>
  );
}
