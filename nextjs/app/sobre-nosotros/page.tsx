import { Button } from "@/components/Button";
import { CheckIcon } from "@/components/Icons";
import { FramePhoto } from "@/components/FramePhoto";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { Reveal } from "@/components/Reveal";
import { DELIVERY, FIT } from "@/data/content";
import { mainShot, modelCount, pick } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { OG_BASE, alternatesFor } from "@/lib/seo";
import { MESSAGES } from "@/lib/whatsapp";

export const metadata = {
  title: { absolute: "Sobre nosotros: lentes a precio justo | Lentes Pura Vida" },
  description: "Somos un negocio familiar que trae a Costa Rica lentes recetados hechos en EE.UU. a un precio justo. Conozca cómo trabajamos y por qué cuestan menos.",
  alternates: alternatesFor("/sobre-nosotros"),
  openGraph: { ...OG_BASE, url: "/sobre-nosotros", title: "Sobre Lentes Pura Vida", description: "Ver bien no debería ser un lujo." },
};

const MAIN = pick("delaware", "tortoise");

export default function Page() {
  return (
    <>
      <PageHead title="Ver bien no debería ser un lujo." lead="Traemos a Costa Rica lentes hechos en Estados Unidos, a un precio justo para cualquier familia." path="/sobre-nosotros" crumb="Sobre nosotros">
        <div className="about-stage" aria-hidden="true"><FramePhoto shot={mainShot(MAIN.color)} alt="" sizes="(min-width: 900px) 520px, 90vw" eager priority /></div>
        <dl className="facts">
          <div><dt>Hasta 60%</dt><dd>menos que en la óptica</dd></div>
          <div><dt>EE.UU.</dt><dd>laboratorio óptico certificado</dd></div>
          <div><dt>{DELIVERY}</dt><dd>hasta su casa</dd></div>
        </dl>
      </PageHead>
      <section className="section section--tight">
        <div className="wrap chapters">
          <Reveal className="chapter">
            <span className="step-n num" aria-hidden="true">1</span>
            <h2 className="h2-sm">En Costa Rica, ver bien sale caro</h2>
            <p className="lead">Un par de lentes recetados en una óptica local cuesta entre <strong>$110 y $250 o más</strong>.</p>
            <p>La diferencia no está en la calidad. Está en el alquiler del local, las marcas de moda y los vendedores a comisión. Y eso lo termina pagando usted.</p>
          </Reveal>
          <Reveal className="chapter">
            <span className="step-n num" aria-hidden="true">2</span>
            <h2 className="h2-sm">Cómo lo hacemos</h2>
            <p>Trabajamos directo con un laboratorio óptico certificado en Estados Unidos. Ahí hacen cada par con su receta exacta.</p>
            <p className="small muted">Lo que no le cobramos: alquiler del local, marcas de moda, vendedores a comisión.</p>
          </Reveal>
          <Reveal className="chapter">
            <span className="step-n num" aria-hidden="true">3</span>
            <h2 className="h2-sm">Quiénes somos</h2>
            <p>Somos un negocio familiar. Cada cotización la hacemos nosotros: revisamos su receta, le explicamos las opciones en palabras sencillas y le acompañamos hasta que sus lentes le queden bien.</p>
            <blockquote className="pull">{FIT[1]}</blockquote>
          </Reveal>
          <Reveal className="chapter">
            <span className="step-n num" aria-hidden="true">4</span>
            <h2 className="h2-sm">Lo que puede esperar</h2>
            <ul className="perks">
              {["Laboratorio óptico certificado", "Pago por SINPE Móvil o transferencia", "Envío a todo Costa Rica. Le avisamos cuando esté en camino", "Garantía de fábrica, con reemplazo sin costo"].map((t) => (
                <li key={t}><CheckIcon className="text-brand" /> <span>{t}</span></li>
              ))}
            </ul>
            <Button href="/envios-y-garantia" variant="tertiary">Envíos y garantía en detalle</Button>
          </Reveal>
        </div>
      </section>
      <section className="band" aria-labelledby="h-band">
        <div className="wrap band-inner">
          <h2 id="h-band">Encuentre sus lentes</h2>
          <p>{modelCount} modelos, hasta 60% menos que en la óptica. Una persona le manda el precio total por WhatsApp.</p>
          <div className="band-actions">
            <Button href="/lentes" variant="primary-light">Ver los {modelCount} modelos</Button>
            <Button wa={{ msg: MESSAGES.general, place: "about-band" }} variant="tertiary-light">O escríbanos por WhatsApp</Button>
          </div>
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", name: "Sobre nosotros | Lentes Pura Vida", url: `${SITE_URL}/sobre-nosotros`, inLanguage: "es-CR", isPartOf: { "@id": `${SITE_URL}/#website` }, about: { "@id": `${SITE_URL}/#business` } }} />
    </>
  );
}
