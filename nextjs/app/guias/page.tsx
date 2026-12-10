// /guias: hub for the buying guides, the lens-option pages and the shape landings (SEO/AEO pass, branch seo).
import Link from "next/link";
import { GuideBand } from "@/components/GuideBlocks";
import { ArrowIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { GUIDE_PAGES, LENS_PAGES, PAGE_LABELS, SHAPES } from "@/data/guides";
import { SITE_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/guias",
  title: "Guías para escoger lentes recetados | Lentes Pura Vida",
  description: "Guías en palabras sencillas para pedir lentes recetados en Costa Rica: cómo leer su receta, medir la distancia pupilar, precios, formas y materiales.",
  ogTitle: "Guías para escoger y pedir sus lentes",
});

const GROUPS = [
  { id: "guias", title: "Antes de pedir", paths: GUIDE_PAGES.map((g) => g.path) },
  { id: "tratamientos", title: "Tipos de lentes y tratamientos", paths: ["/lentes-y-tratamientos", ...LENS_PAGES.map((g) => g.path)] },
  { id: "formas", title: "Lentes por forma y para quién", paths: [...SHAPES.map((s) => s.path), "/lentes/ninos"] },
];

export default function Page() {
  const all = GROUPS.flatMap((g) => g.paths);
  return (
    <>
      <PageHead
        title="Guías para escoger y pedir sus lentes"
        lead="Respuestas cortas a lo que más nos preguntan: la receta, la distancia pupilar, qué lente le conviene y cuánto cuesta. Si le queda una duda, escríbanos por WhatsApp."
        path="/guias"
        crumb="Guías"
      />
      {GROUPS.map((g) => (
        <section key={g.id} className="section section--tight" aria-labelledby={`h-${g.id}`}>
          <div className="wrap grid gap-4">
            <h2 id={`h-${g.id}`} className="h2-sm">{g.title}</h2>
            <ul className="hub-grid">
              {g.paths.map((p) => (
                <li key={p}>
                  <Link href={p} className="related-card">
                    <strong>{PAGE_LABELS[p].label}</strong>
                    <span className="small muted">{PAGE_LABELS[p].blurb}</span>
                    <ArrowIcon size={18} className="related-go" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <div className="mt-12" />
      <GuideBand title="¿No encontró su respuesta?" text="Escríbanos. Le responde una persona, no un robot." msg="Hola, tengo una pregunta sobre los lentes." label="Escribir por WhatsApp" place="guias-banda" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Guías para escoger y pedir sus lentes",
          url: `${SITE_URL}/guias`,
          inLanguage: "es-CR",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          mainEntity: { "@type": "ItemList", numberOfItems: all.length, itemListElement: all.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${p}`, name: PAGE_LABELS[p].label })) },
        }}
      />
    </>
  );
}
