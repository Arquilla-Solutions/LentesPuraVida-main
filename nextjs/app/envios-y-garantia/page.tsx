import { Button } from "@/components/Button";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { CheckIcon } from "@/components/Icons";
import { PageHead } from "@/components/PageHead";
import { Reveal } from "@/components/Reveal";
import { DELIVERY, FIT, faqJsonLd, type FaqItem } from "@/data/content";
import { CR_PROVINCES, FREE_SHIP } from "@/lib/site";
import { OG_BASE, alternatesFor } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Envíos a todo Costa Rica y garantía | Lentes Pura Vida" },
  description: `Envío de lentes recetados a todo Costa Rica, las 7 provincias, en ${DELIVERY}. Garantía de fábrica y pago por SINPE Móvil o transferencia.`,
  alternates: alternatesFor("/envios-y-garantia"),
  openGraph: { ...OG_BASE, url: "/envios-y-garantia", title: "Envíos y garantía", description: "Envío a las 7 provincias de Costa Rica y garantía de fábrica." },
};

const SHIP_FAQ: FaqItem[] = [
  { id: "todo-el-pais", q: "¿Envían lentes a todo Costa Rica?", a: `Sí. Enviamos a las 7 provincias: ${CR_PROVINCES.slice(0, -1).join(", ")} y ${CR_PROVINCES[CR_PROVINCES.length - 1]}. Igual a la ciudad que a la playa o la montaña, a su casa, oficina o sucursal de Correos de Costa Rica.` },
  { id: "cuanto-tarda", q: "¿Cuánto tardan en llegar los lentes?", a: `${DELIVERY[0].toUpperCase()}${DELIVERY.slice(1)}, contados desde que hacemos el pedido al laboratorio. Le avisamos cuando esté en camino.` },
  { id: "costo", q: "¿Cuánto cuesta el envío?", a: `El envío va incluido en el precio total que le cotizamos por WhatsApp. En pedidos de $${FREE_SHIP} o más, el envío es gratis.` },
  { id: "donde-va", q: "¿Cómo sé cuándo llegan mis lentes?", a: "Le escribimos por WhatsApp, en el mismo chat del pedido, cuando sus lentes estén en camino. Si tiene una duda en cualquier momento, escríbanos ahí." },
  { id: "defecto", q: "¿Qué pasa si llegan con un defecto?", a: "Tienen garantía de fábrica: si llegan con un defecto de fabricación, se los reemplazamos sin costo. Escríbanos por WhatsApp con una foto del problema." },
];

const TIMELINE = [
  { h: "Confirmamos su pedido", p: FIT[0] },
  { h: "Paga cuando esté de acuerdo", p: "Por SINPE Móvil o transferencia, solo después de confirmar el precio total con usted." },
  { h: "Hacemos sus lentes en EE.UU.", p: "En un laboratorio óptico certificado, con su receta exacta." },
  { h: "Salen hacia Costa Rica", p: "Despachamos desde el laboratorio en EE.UU. Le avisamos cuando esté en camino." },
  { h: "Llegan a su puerta", p: "A su casa, oficina o sucursal de Correos de Costa Rica." },
];

export default function Page() {
  return (
    <>
      <PageHead title="Envíos y garantía" lead="De nuestro laboratorio en EE.UU. a su casa. Lo que necesita saber antes de pedir, en corto." path="/envios-y-garantia" crumb="Envíos y garantía">
        <dl className="facts">
          <div><dt>Llegan en</dt><dd>{DELIVERY}</dd></div>
          <div><dt>Enviamos a</dt><dd>las 7 provincias</dd></div>
          <div><dt>Envío gratis</dt><dd>desde ${FREE_SHIP}</dd></div>
        </dl>
      </PageHead>
      <section className="section section--tight" aria-labelledby="h-ship">
        <div className="wrap">
          <div className="section-head"><h2 id="h-ship">Del pedido a su puerta</h2><p className="lead">Así viajan sus lentes. Una persona le atiende por WhatsApp en cada paso.</p></div>
          <ol className="timeline timeline--wide">{TIMELINE.map((t) => <li key={t.h}><strong>{t.h}</strong><span>{t.p}</span></li>)}</ol>
          <p className="small muted mt-6">El plazo de {DELIVERY} cuenta desde que hacemos el pedido al laboratorio.</p>
        </div>
      </section>
      <section className="section section--gray" aria-labelledby="h-reach">
        <div className="wrap split">
          <div className="grid gap-4 content-start">
            <h2 id="h-reach">Envío a todo Costa Rica: llegamos a las 7 provincias</h2>
            <p className="lead">A su casa, oficina o sucursal de Correos de Costa Rica, en {DELIVERY}. Igual a Escazú que a Liberia, San Carlos, Pérez Zeledón o Limón.</p>
            <ul className="provinces">{CR_PROVINCES.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <Reveal className="free-card">
            <p className="free-big">Envío gratis</p>
            <p>en pedidos de <strong>${FREE_SHIP} o más</strong>.</p>
            <p className="small muted">Por ejemplo, cuando pide lentes para varias personas de la familia. Los lentes graduados también cuentan para el total.</p>
          </Reveal>
        </div>
      </section>
      <section className="section" aria-labelledby="h-warranty">
        <div className="wrap split">
          <div className="grid gap-4 content-start">
            <h2 id="h-warranty">Garantía de fábrica</h2>
            <p className="lead">Si los lentes llegan con un defecto de fabricación, se los reemplazamos sin costo.</p>
          </div>
          <div className="grid gap-4">
            <h3>Si algo llega mal</h3>
            <ol className="timeline">
              <li><strong>Escríbanos por WhatsApp</strong><span>Con una foto del problema.</span></li>
              <li><strong>Lo revisamos y lo resolvemos</strong><span>Si es de fábrica, el reemplazo no le cuesta nada.</span></li>
            </ol>
            <h3 className="mt-4">Antes y después del pedido</h3>
            <ul className="perks">{FIT.map((f) => <li key={f}><CheckIcon className="text-brand" /> <span>{f}</span></li>)}</ul>
          </div>
        </div>
      </section>
      <section className="section section--gray" aria-labelledby="h-pay">
        <div className="wrap">
          <div className="section-head"><h2 id="h-pay">Pago</h2><p className="lead">En colones, desde su banco. Sin cuentas que crear.</p></div>
          <div className="lens-grid">
            <div className="lens-card"><h3>SINPE Móvil</h3><p className="muted">Desde la app de su banco, en colones.</p></div>
            <div className="lens-card"><h3>Transferencia bancaria</h3><p className="muted">Desde su banco, en colones.</p></div>
            <div className="lens-card"><h3>Cuándo se paga</h3><p className="muted">Solo después de confirmar el precio total con usted. Todo queda por escrito en su chat de WhatsApp.</p></div>
          </div>
        </div>
      </section>
      <section className="section" aria-labelledby="preguntas">
        <div className="wrap faq-grid">
          <div className="grid gap-3 content-start">
            <h2 id="preguntas">Preguntas sobre envíos</h2>
            <p className="lead">Lo que más nos preguntan antes de pedir.</p>
          </div>
          <Faq items={SHIP_FAQ} openFirst={false} />
        </div>
      </section>
      <section className="band" aria-labelledby="h-band">
        <div className="wrap band-inner">
          <h2 id="h-band">Escoja sus lentes, nosotros se los llevamos</h2>
          <p>Una persona le manda el precio total por WhatsApp, con el envío a su casa incluido en la cotización.</p>
          <div className="band-actions">
            <Button href="/lentes" variant="primary-light">Ver lentes</Button>
            <Button wa={{ msg: "Hola, tengo una pregunta sobre envíos y garantía.", place: "envios" }} variant="tertiary-light">Preguntar por envíos o garantía</Button>
          </div>
        </div>
      </section>
      <JsonLd data={faqJsonLd(SHIP_FAQ)} />
    </>
  );
}
