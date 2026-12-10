import { Button } from "@/components/Button";
import { Faq } from "@/components/Faq";
import { WaIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { Reveal } from "@/components/Reveal";
import { ALL_FAQ, STEPS_FULL, faqJsonLd } from "@/data/content";
import { EXAM_DISCOUNT } from "@/lib/site";
import { OG_BASE, alternatesFor } from "@/lib/seo";
import { MESSAGES } from "@/lib/whatsapp";

export const metadata = {
  title: { absolute: "Cómo pedir lentes recetados en Costa Rica | Lentes Pura Vida" },
  description: "Escoja sus lentes, escriba su receta o mándela por WhatsApp y una persona le cotiza el total. Pago por SINPE Móvil o transferencia. Envío a todo el país.",
  alternates: alternatesFor("/como-funciona"),
  openGraph: { ...OG_BASE, url: "/como-funciona", title: "Cómo pedir sus lentes", description: "Cuatro pasos, sin cuentas ni contraseñas. Una persona le atiende por WhatsApp." },
};

export default function Page() {
  return (
    <>
      <PageHead title="Cómo pedir sus lentes" lead="Cuatro pasos, sin cuentas ni contraseñas. Una persona le atiende por WhatsApp." path="/como-funciona" crumb="Cómo funciona" />
      <section className="section section--tight" aria-labelledby="h-steps">
        <div className="wrap split">
          <div className="grid gap-4 content-start">
            <h2 id="h-steps">Los cuatro pasos</h2>
            <p className="lead">Del carrito a su casa. Nada se cobra hasta que usted esté de acuerdo con el precio total.</p>
            <Button href="/lentes" block="phone" className="justify-self-start">Ver lentes</Button>
          </div>
          <ol className="steps steps--list">
            {STEPS_FULL.map((s, i) => (
              <li key={s.h}>
                <Reveal delay={i * 0.06} className="step step--row">
                  <span className="step-n num" aria-hidden="true">{i + 1}</span>
                  <div><h3>{s.h}</h3><p className="muted">{s.p}</p></div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="wrap" aria-labelledby="h-norx">
        <Reveal className="exam" >
          <p className="exam-amount num" aria-hidden="true">${EXAM_DISCOUNT}</p>
          <div className="grid gap-2" id="sin-receta">
            <h2 id="h-norx" className="exam-title">¿No tiene receta?</h2>
            <p className="muted">Hágase el examen de la vista donde usted confíe. Después escriba la receta al confirmar el pedido o mándenos una foto por WhatsApp. Si nos manda el recibo del examen, le rebajamos hasta ${EXAM_DISCOUNT}.</p>
          </div>
          <Button wa={{ msg: MESSAGES.noRx, place: "como-funciona-norx" }} variant="tertiary"><WaIcon size={18} /> Preguntar por WhatsApp</Button>
        </Reveal>
      </section>
      <section className="section" aria-labelledby="preguntas">
        <div className="wrap faq-grid">
          <div className="grid gap-3 content-start">
            <h2 id="preguntas">Preguntas frecuentes</h2>
            <p className="lead">Toque una pregunta para ver la respuesta.</p>
          </div>
          <Faq items={ALL_FAQ} openFirst={false} />
        </div>
      </section>
      <section className="band" aria-labelledby="h-band">
        <div className="wrap band-inner">
          <h2 id="h-band">¿Tiene otra pregunta?</h2>
          <p>Escríbanos. Le responde una persona, no un robot.</p>
          <Button wa={{ msg: "Hola, tengo una pregunta sobre los lentes.", place: "como-funciona-band" }} variant="primary-light"><WaIcon size={18} /> Escribir por WhatsApp</Button>
        </div>
      </section>
      <JsonLd data={faqJsonLd(ALL_FAQ)} />
    </>
  );
}
