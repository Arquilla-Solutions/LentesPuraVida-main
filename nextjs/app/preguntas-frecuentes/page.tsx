// /preguntas-frecuentes: every customer question in one place (receta, precio, envíos, extras, garantía), grouped,
// with one FAQPage JSON-LD for all of them. Questions come from src/data/content.ts (FAQ_GROUPS), the same copy as
// the home page, /como-funciona and /envios-y-garantia.
import Link from "next/link";
import { Button } from "@/components/Button";
import { Faq } from "@/components/Faq";
import { WaIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { FAQ_GROUPS, faqJsonLd } from "@/data/content";
import { OG_BASE, alternatesFor } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Preguntas frecuentes: lentes recetados | Lentes Pura Vida" },
  description: "Respuestas sobre receta, precio, pago por SINPE Móvil, envíos a toda Costa Rica en 1 a 3 semanas, extras opcionales y garantía de fábrica de sus lentes.",
  alternates: alternatesFor("/preguntas-frecuentes"),
  openGraph: { ...OG_BASE, url: "/preguntas-frecuentes", title: "Preguntas frecuentes", description: "Receta, precio, pago, envíos a toda Costa Rica y garantía, en corto." },
};

export default function Page() {
  return (
    <>
      <PageHead title="Preguntas frecuentes" lead="Receta, precio, pago, envíos y garantía. Toque una pregunta para ver la respuesta." path="/preguntas-frecuentes" crumb="Preguntas frecuentes">
        <nav className="faq-jump" aria-label="Temas">
          <ul className="chips">{FAQ_GROUPS.map((g) => <li key={g.id}><Link className="chip" href={`#${g.id}`}>{g.h}</Link></li>)}</ul>
        </nav>
      </PageHead>
      {FAQ_GROUPS.map((g, i) => (
        <section key={g.id} className={`section${i % 2 ? " section--gray" : ""}`} aria-labelledby={g.id}>
          <div className="wrap faq-grid">
            <div className="grid gap-3 content-start">
              <h2 id={g.id}>{g.h}</h2>
            </div>
            <Faq items={g.items} openFirst={false} />
          </div>
        </section>
      ))}
      <section className="band" aria-labelledby="h-band">
        <div className="wrap band-inner">
          <h2 id="h-band">¿Tiene otra pregunta?</h2>
          <p>Escríbanos. Le responde una persona, no un robot.</p>
          <Button wa={{ msg: "Hola, tengo una pregunta sobre los lentes.", place: "faq-band" }} variant="primary-light"><WaIcon size={18} /> Escribir por WhatsApp</Button>
        </div>
      </section>
      <JsonLd data={faqJsonLd(FAQ_GROUPS.flatMap((g) => g.items))} />
    </>
  );
}
