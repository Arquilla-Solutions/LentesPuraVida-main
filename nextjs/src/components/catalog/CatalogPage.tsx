// /lentes, /catalogo and /lentes/mujer|hombre|unisex: the filter sidebar (breadcrumb + heading on top),
// utility bar, grid, and one compact WhatsApp help strip. JSON-LD: CollectionPage + ItemList, BreadcrumbList.
import Link from "next/link";
import { CATEGORIES, COLOR_FAMILIES, FRAMES, breadcrumbJsonLd, filterData, framesIn, type Category } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { MESSAGES } from "@/lib/whatsapp";
import { Button } from "../Button";
import { JsonLd } from "../JsonLd";
import { ProductCard } from "../ProductCard";
import { WaIcon } from "../Icons";
import { CatalogBrowser, type CatLink, type Option } from "./CatalogBrowser";

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const CATS: CatLink[] = [{ id: "all", label: "Todos", path: "/lentes" }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.label, path: c.path }))];

export function CatalogPage({ cat }: { cat?: Category }) {
  // Filtered here, on the server: a category page's HTML, ItemList and filter data hold only that category's frames.
  // (Today every frame with photos is tagged "Hombre / Mujer", so the three lists come out the same until the
  // catalog spreadsheet marks frames for one group only.)
  const list = cat ? framesIn(cat.id) : FRAMES;
  const data = filterData(list);
  const uniq = (vals: string[]) => [...new Set(vals)].map((v) => ({ id: slug(v), label: v }));
  const groups: Record<"forma" | "color" | "material" | "precio", Option[]> = {
    forma: uniq(["Rectangulares", "Cuadrados", "Redondos"].filter((s) => data.some((f) => f.shape === s))),
    color: COLOR_FAMILIES.filter((c) => data.some((f) => f.families.includes(c.id))).map((c) => ({ id: c.id, label: c.label, sw: c.sw })),
    material: uniq(["Plástico", "Metal"].filter((m) => data.some((f) => f.material === m))),
    precio: [...new Set(data.map((f) => f.price))].sort((a, b) => a - b).map((p) => ({ id: String(p), label: `$${p}` })),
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
  const head = (
    <header className="cat-head">
      <nav className="crumbs" aria-label="Ruta">
        <ol>{crumbs.map((c, i) => <li key={c.path}>{i < crumbs.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>)}</ol>
      </nav>
      <h1>{cat?.h1 ?? "Lentes recetados"}</h1>
      <p className="cat-lead">{cat ? cat.intro : "$30 o $45 sin graduación. Le cotizamos los lentes graduados según su receta."}</p>
    </header>
  );
  return (
    <div className="wrap page page--cat">
      <CatalogBrowser frames={data} cards={cards} groups={groups} head={head} cats={CATS} current={path} />
      <div className="cat-help">
        <p><strong>¿No sabe cuáles le quedan?</strong> <span className="muted">Mándenos el número que viene por dentro de la patilla de sus lentes actuales y le ayudamos a escoger.</span></p>
        <Button wa={{ msg: MESSAGES.help, place: "catalog-help" }} variant="secondary" size="sm"><WaIcon size={18} /> Pedir ayuda por WhatsApp</Button>
      </div>
      <JsonLd data={jsonLd} />
    </div>
  );
}
