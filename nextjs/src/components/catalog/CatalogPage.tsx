// /lentes and /lentes/mujer|hombre|unisex: heading, category chips, filters + sort + grid, JSON-LD.
import Link from "next/link";
import { CATEGORIES, COLOR_FAMILIES, FRAMES, breadcrumbJsonLd, filterData, framesIn, type Category } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { Button } from "../Button";
import { JsonLd } from "../JsonLd";
import { ProductCard } from "../ProductCard";
import { WaIcon } from "../Icons";
import { CatalogBrowser, type Option } from "./CatalogBrowser";

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function CatalogPage({ cat }: { cat?: Category }) {
  const list = cat ? framesIn(cat.id) : FRAMES;
  const data = filterData(list);
  const uniq = (vals: string[]) => [...new Set(vals)].map((v) => ({ id: slug(v), label: v }));
  const groups: Record<"forma" | "material" | "color" | "precio", Option[]> = {
    forma: uniq(["Rectangulares", "Redondos", "Cuadrados"].filter((s) => data.some((f) => f.shape === s))),
    material: uniq(["Plástico", "Metal"].filter((m) => data.some((f) => f.material === m))),
    color: COLOR_FAMILIES.filter((c) => data.some((f) => f.families.includes(c.id))).map((c) => ({ id: c.id, label: c.label, sw: c.sw })),
    precio: [...new Set(data.map((f) => f.price))].sort((a, b) => a - b).map((p) => ({ id: String(p), label: `$${p} sin graduación` })),
  };
  const cards = Object.fromEntries(list.map((f, i) => [f.slug, <ProductCard key={f.slug} frame={f} eager={i < 2} />]));
  const path = cat?.path ?? "/lentes";
  const crumbs = [{ name: "Inicio", path: "/" }, { name: "Lentes", path: "/lentes" }, ...(cat ? [{ name: cat.label, path: cat.path }] : [])];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: cat?.h1 ?? "Lentes recetados",
      url: `${SITE_URL}${path}`,
      inLanguage: "es-CR",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: list.length,
        itemListElement: list.map((f, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/lentes/${f.slug}`, name: `Lentes ${f.name}` })),
      },
    },
    breadcrumbJsonLd(SITE_URL, crumbs),
  ];
  return (
    <div className="wrap page">
      <nav className="crumbs" aria-label="Ruta">
        <ol>{crumbs.map((c, i) => <li key={c.path}>{i < crumbs.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>)}</ol>
      </nav>
      <header className="page-head">
        <h1>{cat?.h1 ?? "Lentes recetados"}</h1>
        <p className="lead">{cat?.intro ?? `${list.length} modelos de plástico y metal, $30 o $45 sin graduación. Escoja los que le gusten y le cotizamos los lentes graduados según su receta.`}</p>
      </header>
      <nav className="chips" aria-label="Categorías">
        <Link href="/lentes" className="chip" aria-current={!cat ? "page" : undefined}>Todos</Link>
        {CATEGORIES.map((c) => <Link key={c.id} href={c.path} className="chip" aria-current={cat?.id === c.id ? "page" : undefined}>{c.label}</Link>)}
      </nav>
      <CatalogBrowser frames={data} cards={cards} groups={groups} />
      <div className="cat-help">
        <p><strong>¿No sabe cuáles le quedan?</strong> <span className="muted">Mándenos el número que viene por dentro de la patilla de sus lentes actuales y le ayudamos a escoger.</span></p>
        <Button wa={{ msg: MESSAGES.help, place: "catalog-help" }} variant="tertiary"><WaIcon size={18} /> Pedir ayuda por WhatsApp</Button>
      </div>
      <JsonLd data={jsonLd} />
    </div>
  );
}
