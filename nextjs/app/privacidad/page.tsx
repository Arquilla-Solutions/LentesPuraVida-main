// DRAFT for Sebastian to read before going live (Costa Rica Ley 8968 treats health data, such as a receta, as sensitive).
import { Button } from "@/components/Button";
import { PageHead } from "@/components/PageHead";
import { OG_BASE, alternatesFor } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Política de privacidad | Lentes Pura Vida" },
  description: "Qué datos pedimos para cotizar y enviar sus lentes recetados, para qué los usamos, con quién los compartimos y cómo puede pedir que los borremos.",
  alternates: alternatesFor("/privacidad"),
  openGraph: { ...OG_BASE, url: "/privacidad", title: "Política de privacidad", description: "Cómo cuidamos sus datos y su receta." },
};

const TOC = [
  { id: "h-datos", h: "Qué datos le pedimos" },
  { id: "h-uso", h: "Para qué los usamos" },
  { id: "h-compartir", h: "Con quién los compartimos" },
  { id: "h-derechos", h: "Sus derechos" },
  { id: "h-sitio", h: "Este sitio web" },
];

export default function Page() {
  return (
    <>
      <PageHead title="Política de privacidad" lead="Última actualización: diciembre de 2026." path="/privacidad" crumb="Privacidad" />
      <div className="wrap legal">
        <aside className="legal-side">
          <h2 className="h3">En pocas palabras</h2>
          <ul className="perks small">
            <li>No vendemos sus datos a nadie.</li>
            <li>Su receta es un dato de salud y la tratamos con especial cuidado.</li>
            <li>Puede pedirnos ver, corregir o borrar sus datos en cualquier momento.</li>
          </ul>
          <nav aria-label="En esta página"><ul className="legal-toc">{TOC.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.h}</a></li>)}</ul></nav>
        </aside>
        <article className="prose">
          <h2 id="h-datos">Qué datos le pedimos</h2>
          <p>Para cotizar y enviarle sus lentes le pedimos su nombre, su número de WhatsApp, su receta (escrita en el pedido o en foto), la dirección de entrega y, si aplica, el comprobante de pago. Su correo electrónico es opcional.</p>
          <p>Su receta es un dato de salud y la tratamos con especial cuidado.</p>
          <h2 id="h-uso">Para qué los usamos</h2>
          <ul>
            <li>Cotizar sus lentes y confirmar el pedido con usted.</li>
            <li>Hacer el pedido al laboratorio que fabrica los lentes y coordinar el envío.</li>
            <li>Darle seguimiento y atender la garantía.</li>
            <li>Si usted lo acepta, recordarle cuándo le toca revisarse la vista.</li>
          </ul>
          <h2 id="h-compartir">Con quién los compartimos</h2>
          <p>Solo con quien necesita los datos para hacer y entregar sus lentes: el laboratorio óptico (su receta y medidas) y la empresa de envío (su nombre, teléfono y dirección). No vendemos sus datos a nadie.</p>
          <h2 id="h-derechos">Sus derechos</h2>
          <p>Conforme a la Ley 8968 de Protección de la Persona frente al Tratamiento de sus Datos Personales, usted puede pedirnos en cualquier momento ver, corregir o borrar sus datos. Escríbanos por WhatsApp y lo hacemos.</p>
          <h2 id="h-sitio">Este sitio web</h2>
          <ul>
            <li>No necesita crear una cuenta.</li>
            <li>Su carrito se guarda en su navegador, para que no se pierda si vuelve atrás.</li>
            <li>Al confirmar, guardamos el pedido (con su receta, si la escribió) en nuestro propio sistema privado de pedidos, para poder procesarlo. También se abre en WhatsApp para confirmarlo con usted.</li>
            <li>Si nos deja su correo, le enviamos una copia del pedido por correo electrónico a través de Resend, el servicio que usamos para mandar esos correos. Nosotros también recibimos una copia interna del pedido por correo. Además, para medir nuestros anuncios, le enviamos a Meta una versión cifrada de su correo, como se explica más abajo.</li>
            <li>Si llega desde un anuncio, guardamos en su navegador, solo durante la visita, de qué anuncio vino, para saber qué publicidad funciona.</li>
            <li>Usamos el píxel de Meta (Facebook e Instagram) para medir las visitas y nuestros anuncios. Nuestro servidor también le avisa a Meta de esas mismas acciones (por ejemplo, páginas vistas, lentes agregados al carrito o un toque en WhatsApp), con la IP y el navegador de su dispositivo y los identificadores de Meta de su visita.</li>
            <li>Cuando usted hace un pedido, nuestro servidor le avisa a Meta con el código del pedido, los modelos, el total de los lentes sin graduación, la IP y el navegador de su dispositivo y, en forma cifrada (hash SHA-256), su correo, su número de WhatsApp, su nombre, sus apellidos y el país. Meta usa esos códigos para saber si el pedido vino de un anuncio. Nunca le enviamos su receta ni su dirección.</li>
            <li>Usamos PostHog para entender cómo se usa el sitio y para ver grabaciones anónimas de las visitas, con sus datos personales y su receta ocultos.</li>
          </ul>
          <p><strong>¿Una consulta sobre sus datos?</strong> Escríbanos por WhatsApp.</p>
          <Button wa={{ msg: "Hola, tengo una consulta sobre mis datos.", place: "privacidad" }} variant="secondary">Escribir por WhatsApp</Button>
        </article>
      </div>
    </>
  );
}
