import Link from "next/link";
import { Button } from "@/components/Button";
import { RelatedLinks } from "@/components/GuideBlocks";
import { CheckIcon, PlusIcon, WaIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { Reveal } from "@/components/Reveal";
import { LENS_COATINGS } from "@/data/content";
import { LENS_PAGES } from "@/data/guides";
import { SITE_URL } from "@/lib/site";
import { OG_BASE, alternatesFor } from "@/lib/seo";
import { MESSAGES } from "@/lib/whatsapp";

export const metadata = {
  title: { absolute: "Tipos de lentes graduados y tratamientos | Lentes Pura Vida" },
  description: "Visión sencilla, bifocales, progresivos, antirreflejo, luz azul, fotocromáticos, polarizados y alto índice, explicados para escoger sin pagar de más.",
  alternates: alternatesFor("/lentes-y-tratamientos"),
  openGraph: { ...OG_BASE, type: "article" as const, url: "/lentes-y-tratamientos", title: "Tipos de lentes, explicados sin enredos", description: "Para que escoja lo que de verdad necesita." },
};

// Each option links to its own page when there is one (src/data/guides.ts).
const PAGE: Record<string, [string, string]> = {
  Bifocales: ["/lentes-y-tratamientos/progresivos", "Bifocales y progresivos"],
  Progresivos: ["/lentes-y-tratamientos/progresivos", "Cómo funcionan los progresivos"],
  "Lentes delgados (alto índice)": ["/lentes-y-tratamientos/alto-indice", "Cuándo conviene el alto índice"],
  Antirreflejo: ["/lentes-y-tratamientos/antirreflejo", "Para qué sirve el antirreflejo"],
  "Filtro de luz azul": ["/lentes-y-tratamientos/luz-azul", "Lentes con filtro de luz azul"],
  Fotocromáticos: ["/lentes-y-tratamientos/fotocromaticos", "Lentes fotocromáticos"],
  Polarizados: ["/lentes-y-tratamientos/lentes-de-sol-graduados", "Lentes de sol graduados"],
};
const more = (h: string) => (PAGE[h] ? <Link className="btn-tertiary" href={PAGE[h][0]}>{PAGE[h][1]}</Link> : null);

const LENSES = [
  { h: "Monofocales (visión sencilla)", p: "Una sola graduación en todo el lente, para lejos o para leer. Los más comunes y los más económicos." },
  { h: "Bifocales", p: "Dos zonas: arriba para lejos y abajo una ventanita para leer. La línea entre las dos se nota." },
  { h: "Progresivos", p: "Lejos, media distancia y cerca en el mismo lente, sin línea. Lo usual después de los 40. Los primeros días hay que acostumbrarse un poco." },
  { h: "Lentes delgados (alto índice)", p: "Con graduación alta, los lentes normales salen gruesos. Estos son más delgados y livianos. Con su receta le decimos si los necesita." },
];
const OPTIONAL = [
  { h: "Antirreflejo", p: "Quita los reflejos de luces y pantallas. Se ve más claro de noche, por ejemplo manejando." },
  { h: "Filtro de luz azul", p: "Reduce parte de la luz azul de celulares y computadoras. Muchas personas sienten la vista menos cansada, aunque los estudios no han demostrado que proteja los ojos." },
  { h: "Fotocromáticos", p: "Se oscurecen al sol y se aclaran bajo techo. Ojo: dentro del carro se oscurecen poco, porque el parabrisas bloquea la luz que los activa." },
  { h: "Polarizados", p: "Lentes de sol con su graduación. Quitan el brillo del agua y de la carretera. No van junto con fotocromáticos." },
];

export default function Page() {
  return (
    <>
      <PageHead title="Tipos de lentes, explicados sin enredos" lead="Para que escoja lo que de verdad necesita y no pague por extras que no va a usar." path="/lentes-y-tratamientos" crumb="Lentes y tratamientos" />
      <section className="section section--tight" aria-labelledby="h-types">
        <div className="wrap">
          <div className="section-head"><h2 id="h-types">Según su receta</h2><p className="lead">El tipo de lente depende de para qué necesita ver mejor: de lejos, de cerca o las dos cosas.</p></div>
          <ul className="lens-grid lens-grid--2">
            {LENSES.map((l, i) => <li key={l.h}><Reveal delay={(i % 2) * 0.06} className="lens-card"><h3>{l.h}</h3><p className="muted">{l.p}</p>{more(l.h)}</Reveal></li>)}
          </ul>
        </div>
      </section>
      <section className="section section--gray" aria-labelledby="h-treat">
        <div className="wrap">
          <div className="section-head"><h2 id="h-treat">Tratamientos</h2><p className="lead">Todos los tratamientos son opcionales: se escogen al configurar sus lentes y se cotizan aparte, solo si los quiere.</p></div>
          <div className="treat-grid">
            <div className="treat-col">
              <h3 className="treat-title"><CheckIcon className="text-brand" /> Viene con cada pedido</h3>
              <dl>
                <div><dt>Bolsita de microfibra</dt><dd>Para guardar y limpiar sus lentes.</dd></div>
                <div><dt>Hecho en EE.UU.</dt><dd>En un laboratorio óptico certificado, con su receta exacta.</dd></div>
              </dl>
            </div>
            <div className="treat-col">
              <h3 className="treat-title"><PlusIcon /> Opcionales, se cotizan aparte</h3>
              <dl>{[...LENS_COATINGS, ...OPTIONAL].map((l) => <div key={l.h}><dt>{l.h}</dt><dd>{l.p} {more(l.h)}</dd></div>)}</dl>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap section">
        <RelatedLinks paths={[...LENS_PAGES.map((g) => g.path), "/guias/como-leer-su-receta", "/guias/precio-de-lentes-graduados-en-costa-rica"]} title="Cada opción, explicada a fondo" />
      </div>
      <section className="section" aria-labelledby="h-help">
        <div className="wrap split">
          <div className="grid gap-4 content-start">
            <h2 id="h-help">¿No sabe cuál le conviene?</h2>
            <p className="lead">Mándenos su receta y cuéntenos para qué usa más los lentes: computadora, manejar o leer. Le recomendamos la opción más sencilla que le sirva.</p>
          </div>
          <div className="grid gap-3 content-center justify-items-start">
            <Button wa={{ msg: MESSAGES.lensHelp, place: "tratamientos" }} block="phone"><WaIcon size={18} className="wa-on-dark" /> Pregúntenos cuál le conviene</Button>
            <Button href="/lentes" variant="tertiary">Ver los modelos</Button>
          </div>
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: "Tipos de lentes y tratamientos, explicados en palabras sencillas", inLanguage: "es-CR", url: `${SITE_URL}/lentes-y-tratamientos`, datePublished: "2026-11-20", dateModified: "2026-12-10", image: `${SITE_URL}/og-image.png`, author: { "@id": `${SITE_URL}/#business` }, publisher: { "@id": `${SITE_URL}/#business` }, isPartOf: { "@id": `${SITE_URL}/#website` } }} />
    </>
  );
}
