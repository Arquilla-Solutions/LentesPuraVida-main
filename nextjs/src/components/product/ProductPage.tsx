// /lentes/<frame>: the client top (gallery, color, lens options, add to cart), then what the quote includes,
// sizes, folded details, related frames. Product + BreadcrumbList JSON-LD (no per-frame rating).
import Link from "next/link";
import { FIT, DELIVERY, INCLUDES, INCLUDES_EXTRAS_NOTE, INCLUDES_TITLE, STEPS } from "@/data/content";
import { FRAMES, breadcrumbJsonLd, cartColors, mainCategory, mainShot, shapeGroup, type Frame } from "@/lib/catalog";
import { FREE_SHIP, SITE_URL, absoluteUrl } from "@/lib/site";
import { JsonLd } from "../JsonLd";
import { CheckIcon } from "../Icons";
import { ProductCard } from "../ProductCard";
import { ProductHero, type HeroFrame } from "./ProductHero";

const VIEWS = [{ view: "front", label: "de frente" }, { view: "side", label: "de lado" }, { view: "top", label: "en ángulo" }] as const;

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
      shots: VIEWS.filter((v) => c.photos[v.view]).map((v) => ({ view: v.view, label: v.label, shot: c.photos[v.view]! })),
    })),
  };
  const size = frame.sizes.find((s) => s.label === frame.primarySize) ?? frame.sizes[0];
  const related = FRAMES.filter((f) => f.slug !== frame.slug)
    .sort((a, b) => Number(shapeGroup(b.shape) === shapeGroup(frame.shape)) - Number(shapeGroup(a.shape) === shapeGroup(frame.shape)) || Number(b.featured) - Number(a.featured))
    .slice(0, 4);
  const crumbs = [{ name: "Inicio", path: "/" }, { name: "Lentes", path: "/lentes" }, { name: cat.label, path: cat.path }, { name: frame.name, path: `/lentes/${frame.slug}` }];
  const url = `${SITE_URL}/lentes/${frame.slug}`;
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
      image: frame.colors.map((c) => absoluteUrl(mainShot(c).avif)),
      url,
      offers: {
        "@type": "Offer",
        url,
        price: frame.price.toFixed(2),
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@id": `${SITE_URL}/#business` },
        description: "Precio sin graduación. Los lentes graduados se cotizan según la receta.",
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "CR" },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
            transitTime: { "@type": "QuantitativeValue", minValue: 14, maxValue: 21, unitCode: "DAY" },
          },
        },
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
          ship={
            <ul className="pdp-promise">
              <li><CheckIcon className="text-brand" /> <span><strong>Envío a las 7 provincias.</strong> Llega en {DELIVERY}. Le avisamos cuando esté en camino.</span></li>
              <li><CheckIcon className="text-brand" /> <span>{FIT[0]}</span></li>
              <li><CheckIcon className="text-brand" /> <span>Paga por SINPE Móvil o transferencia, solo cuando ya tiene el precio total.</span></li>
            </ul>
          }
        />
      </div>

      <section className="section section--cream" aria-labelledby="h-incl">
        <div className="wrap pdp-more">
          <div>
            <h2 id="h-incl" className="h2-sm">{INCLUDES_TITLE}</h2>
            <ul className="perks mt-5">{INCLUDES.map((t) => <li key={t}><CheckIcon className="text-brand" /> <span>{t}</span></li>)}</ul>
            <p className="small muted mt-4">{INCLUDES_EXTRAS_NOTE} <Link className="btn-tertiary" href="/lentes-y-tratamientos">¿Qué es cada uno?</Link></p>
          </div>
          <div>
            <h2 id="h-medidas" className="h2-sm">Medidas</h2>
            <p className="small muted mt-3">Talla {size.label}, en milímetros. Compárelas con los números por dentro de la patilla de sus lentes actuales: si están a 2 mm o menos, le va a quedar parecido.</p>
            <dl className="sizes">
              <div><dt>Lente</dt><dd className="num">{size.lens} mm</dd></div>
              <div><dt>Puente</dt><dd className="num">{size.bridge} mm</dd></div>
              <div><dt>Patilla</dt><dd className="num">{size.temple} mm</dd></div>
              {frame.weight ? <div><dt>Peso</dt><dd className="num">{frame.weight} g</dd></div> : null}
            </dl>
            <div className="faq mt-6">
              <details>
                <summary>Material y detalles<span className="faq-icon" aria-hidden="true">+</span></summary>
                <div className="faq-a">
                  <p>{frame.desc}</p>
                  <p className="mt-3">{frame.material} · {frame.shape} · {frame.rim}{frame.features.length ? ` · ${frame.features.join(" · ")}` : ""}</p>
                </div>
              </details>
              <details>
                <summary>Cómo funciona el pedido<span className="faq-icon" aria-hidden="true">+</span></summary>
                <ol className="faq-a steps-mini">{STEPS.map((s) => <li key={s.h}><strong>{s.h}.</strong> {s.p}</li>)}</ol>
              </details>
              <details>
                <summary>Envío y garantía<span className="faq-icon" aria-hidden="true">+</span></summary>
                <p className="faq-a">Enviamos a todo el país y llega en {DELIVERY}. Le avisamos cuando esté en camino. El envío es gratis en pedidos de ${FREE_SHIP} o más. Si los lentes llegan con un defecto de fabricación, se los reemplazamos sin costo. {FIT[1]}</p>
              </details>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="h-related">
        <div className="wrap">
          <h2 id="h-related" className="h2-sm mb-8">También le pueden gustar</h2>
          <div className="card-grid">{related.map((f) => <ProductCard key={f.slug} frame={f} />)}</div>
        </div>
      </section>
      <JsonLd data={jsonLd} />
    </>
  );
}
