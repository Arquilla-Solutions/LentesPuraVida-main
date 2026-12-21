// /lentes/<frame>: the client top (gallery, buy box, "Escoger lentes" into the lens panel), then full-width
// accordions with bold sans headings (about the frame + sizes, what the order includes [open], lens types, receta),
// similar models and the store reviews (#opiniones). Product + BreadcrumbList JSON-LD (no per-frame rating).
import Link from "next/link";
import { DELIVERY, PDP_INCLUDES } from "@/data/content";
import { FRAMES, breadcrumbJsonLd, cartColors, frameAlt, mainCategory, shapeGroup, type Frame } from "@/lib/catalog";
import { EXAM_DISCOUNT, FREE_SHIP, SITE_URL, absoluteUrl } from "@/lib/site";
import { OFFER_VALID_FROM, priceValidUntil } from "@/lib/seo";
import { MESSAGES } from "@/lib/whatsapp";
import { waProps } from "../Button";
import { JsonLd } from "../JsonLd";
import { AwardIcon, ChatIcon, PlusIcon, ShieldIcon, TruckIcon, WaIcon, WalletIcon, RxIcon } from "../Icons";
import { ProductCard } from "../ProductCard";
import { Reviews } from "../Reviews";
import { ProductHero, type HeroFrame } from "./ProductHero";

/** "Qué incluye su pedido": icon, title, one line. The first line is the approved "incluye" text. */
const ORDER_INCLUDES = [
  { Icon: ShieldIcon, h: "Bolsita de microfibra y tratamientos a elegir", p: PDP_INCLUDES },
  { Icon: AwardIcon, h: "Hecho en EE.UU.", p: "En un laboratorio óptico certificado, con su receta exacta." },
  { Icon: ChatIcon, h: "Revisión humana por WhatsApp", p: "Una persona revisa su receta y le confirma el precio final antes de cobrar." },
  { Icon: TruckIcon, h: "Envío a toda Costa Rica", p: `Llegan en 1 a 3 semanas. Envío gratis en pedidos de $${FREE_SHIP} o más.` },
  { Icon: RxIcon, h: `$${EXAM_DISCOUNT} de descuento en su examen`, p: `Mándenos el recibo de su examen de la vista y le rebajamos $${EXAM_DISCOUNT}.` },
  { Icon: WalletIcon, h: "Pago fácil por SINPE Móvil", p: "Pague por SINPE Móvil o transferencia bancaria cuando confirme su cotización." },
];
const LENS_TYPES = [
  { h: "Visión sencilla", p: "Para ver de lejos o de cerca." },
  { h: "Progresivos", p: "Lejos, media distancia y cerca en el mismo lente, sin línea." },
  { h: "Lectura", p: "Para leer y para el celular." },
  { h: "Filtro luz azul", p: "Para muchas horas de pantalla." },
  { h: "Fotocromáticos", p: "Se oscurecen al sol y se aclaran bajo techo." },
  { h: "Lentes de sol polarizados", p: "Lentes de sol con su graduación." },
];

function Fold({ id, title, open, children }: { id: string; title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="pdp-fold" id={id} open={open}>
      <summary><h2 className="pdp-fold-h">{title}</h2><span className="pdp-fold-icon" aria-hidden="true"><PlusIcon size={18} /></span></summary>
      <div className="pdp-fold-body">{children}</div>
    </details>
  );
}

/**
 * Same terms as /envios-y-garantia: lenses are made to the customer's receta, so there is no change-of-mind return
 * window; a manufacturing defect is replaced at no cost (photo by WhatsApp). No return days are promised anywhere.
 */
const RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "CR",
  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
  itemDefectReturnFees: "https://schema.org/FreeReturn",
  url: `${SITE_URL}/envios-y-garantia`,
};

const VIEWS = [{ view: "front", label: "de frente", alt: "vista frontal" }, { view: "side", label: "de lado", alt: "vista de lado" }, { view: "top", label: "en ángulo", alt: "vista en ángulo" }] as const;

export function ProductPage({ frame }: { frame: Frame }) {
  const cat = mainCategory(frame);
  const hero: HeroFrame = {
    slug: frame.slug,
    name: frame.name,
    price: frame.price,
    comparePrice: frame.comparePrice,
    kicker: `${frame.categories.length > 1 ? "Unisex" : cat.label} · ${frame.material} · ${frame.shape}`,
    cartColors: cartColors(frame),
    colors: frame.colors.map((c) => ({
      name: c.name,
      slug: c.slug,
      sw: c.swatch.bg,
      shots: VIEWS.filter((v) => c.photos[v.view]).map((v) => ({ view: v.view, label: v.label, alt: frameAlt(frame, c, v.alt), shot: c.photos[v.view]! })),
    })),
  };
  const size = frame.sizes.find((s) => s.label === frame.primarySize) ?? frame.sizes[0];
  const related = FRAMES.filter((f) => f.slug !== frame.slug)
    .sort((a, b) => Number(shapeGroup(b.shape) === shapeGroup(frame.shape)) - Number(shapeGroup(a.shape) === shapeGroup(frame.shape)) || Number(b.featured) - Number(a.featured))
    .slice(0, 4);
  const crumbs = [{ name: "Inicio", path: "/" }, { name: "Lentes", path: "/lentes" }, { name: cat.label, path: cat.path }, { name: frame.name, path: `/lentes/${frame.slug}` }];
  const url = `${SITE_URL}/lentes/${frame.slug}`;
  const first = frame.colors[0];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${url}#product`,
      name: `Lentes ${frame.name}`,
      description: frame.desc,
      sku: frame.slug,
      brand: { "@type": "Brand", name: "Lentes Pura Vida" },
      material: frame.material,
      color: frame.colors.map((c) => c.name).join(", "),
      // Every view of the first color as WebP (Google Merchant listings read WebP; AVIF support is spotty).
      image: VIEWS.map((v) => first.photos[v.view]).filter((s) => s?.webp).map((s) => absoluteUrl(s!.webp!)),
      url,
      offers: {
        "@type": "Offer",
        url,
        price: frame.price.toFixed(2),
        priceCurrency: "USD",
        priceValidUntil: priceValidUntil(),
        validFrom: OFFER_VALID_FROM,
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@id": `${SITE_URL}/#business` },
        description: "Precio sin graduación. Los lentes graduados se cotizan según la receta.",
        shippingDetails: {
          "@type": "OfferShippingDetails",
          // No separate shipping line: shipping is built into the total quoted by WhatsApp (/envios-y-garantia).
          shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "USD" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "CR" },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
            transitTime: { "@type": "QuantitativeValue", minValue: 7, maxValue: 21, unitCode: "DAY" },
          },
        },
        hasMerchantReturnPolicy: RETURN_POLICY,
      },
    },
    breadcrumbJsonLd(SITE_URL, crumbs),
  ];

  return (
    <>
      <div className="wrap pdp">
        <ProductHero
          frame={hero}
          crumbs={
            <nav className="crumbs" aria-label="Ruta">
              <ol>{crumbs.slice(1, -1).map((c) => <li key={c.path}><Link href={c.path}>{c.name}</Link></li>)}<li><span aria-current="page">{frame.name}</span></li></ol>
            </nav>
          }
        />
      </div>

      <section className="pdp-folds wrap" aria-label="Detalles">
        <Fold id="sobre" title="Sobre estos lentes">
          <div className="pdp-about">
            <div className="pdp-about-text">
              <p>{frame.desc}</p>
              <p className="muted">Compare las medidas con los números por dentro de la patilla de sus lentes actuales: si están a 2 mm o menos, le va a quedar parecido.</p>
            </div>
            <dl className="spec">
              <div><dt>Material</dt><dd>{frame.material}</dd></div>
              <div><dt>Forma</dt><dd>{frame.shape}</dd></div>
              <div><dt>Aro</dt><dd>{frame.rim}</dd></div>
              {frame.weight ? <div><dt>Peso</dt><dd className="num">{frame.weight} g</dd></div> : null}
              <div><dt>Talla</dt><dd>{size.label}</dd></div>
              <div><dt>Lente</dt><dd className="num">{size.lens} mm</dd></div>
              <div><dt>Puente</dt><dd className="num">{size.bridge} mm</dd></div>
              <div><dt>Patilla</dt><dd className="num">{size.temple} mm</dd></div>
            </dl>
          </div>
        </Fold>
        <Fold id="incluye" title="Qué incluye su pedido" open>
          <ul className="incl-grid">
            {ORDER_INCLUDES.map(({ Icon, h, p }) => (
              <li key={h}><span className="incl-icon"><Icon size={24} /></span><span><strong>{h}</strong><span>{p}</span></span></li>
            ))}
          </ul>
        </Fold>
        <Fold id="tipos" title="Tipos de lentes y graduación">
          <ul className="lens-list">{LENS_TYPES.map((t) => <li key={t.h}><strong>{t.h}</strong><span>{t.p}</span></li>)}</ul>
          <p className="mt-4"><Link className="btn-tertiary" href="/lentes-y-tratamientos">Ver todos los tipos de lentes</Link></p>
        </Fold>
        <Fold id="receta" title="¿Necesita receta?">
          <div className="pdp-rx">
            <p>Mándenos una foto de su receta por WhatsApp o escríbala al escoger sus lentes. ¿No tiene receta? Hágase el examen de la vista donde usted confíe: si nos manda el recibo, le rebajamos ${EXAM_DISCOUNT}. Sus lentes llegan en {DELIVERY}.</p>
            <p className="pdp-rx-actions">
              <a className="btn btn-secondary btn-sm btn-pill" {...waProps({ msg: MESSAGES.noRx, place: "product-rx" })}><WaIcon size={18} /> Mandar mi receta</a>
              <Link className="btn-tertiary" href="/como-funciona#receta">Qué hacer sin receta</Link>
            </p>
          </div>
        </Fold>
      </section>

      <section className="section" aria-labelledby="h-related">
        <div className="wrap">
          <h2 id="h-related" className="sec-title">Modelos similares</h2>
          <div className="card-grid card-grid--4">{related.map((f) => <ProductCard key={f.slug} frame={f} />)}</div>
        </div>
      </section>

      <section className="section section--gray section--reviews" id="opiniones" aria-labelledby="h-opiniones">
        <div className="wrap"><Reviews headingId="h-opiniones" /></div>
      </section>
      <JsonLd data={jsonLd} />
    </>
  );
}
