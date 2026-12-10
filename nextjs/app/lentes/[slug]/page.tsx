// /lentes/mujer|hombre|unisex (category) and /lentes/<frame> (28 product pages). Phase 1 stubs that render;
// Phase 2 builds the catalog filters and the product page (angle gallery, color swap, zoom).
import { notFound } from "next/navigation";
import { FramePhoto } from "@/components/FramePhoto";
import { ProductCard } from "@/components/ProductCard";
import { Stub } from "@/components/Stub";
import { CATEGORIES, FRAMES, categoryById, frameBySlug, framesIn, mainShot } from "@/lib/catalog";

export const dynamicParams = false;
export function generateStaticParams() {
  return [...CATEGORIES.map((c) => ({ slug: c.id })), ...FRAMES.map((f) => ({ slug: f.slug }))];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = categoryById(slug);
  if (cat) return { title: { absolute: cat.title }, description: cat.description, alternates: { canonical: cat.path } };
  const f = frameBySlug(slug);
  if (!f) return {};
  return {
    title: `Lentes ${f.name} de ${f.material.toLowerCase()}`,
    description: `${f.desc} Envío a toda Costa Rica; le cotizamos los lentes graduados según su receta.`,
    alternates: { canonical: `/lentes/${f.slug}` },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = categoryById(slug);
  if (cat) {
    return (
      <div className="wrap stub">
        <h1>{cat.h1}</h1>
        <p className="lead max-w-2xl">{cat.intro}</p>
        <div className="card-grid mt-6">{framesIn(cat.id).map((f) => <ProductCard key={f.slug} frame={f} />)}</div>
      </div>
    );
  }
  const f = frameBySlug(slug);
  if (!f) notFound();
  const c = f.colors[0];
  return (
    <Stub title={`Lentes ${f.name}`} lead={`${f.desc} $${f.price} sin graduación. La página completa del modelo llega en la fase 2.`}>
      <div className="card-media max-w-xl grid place-items-center p-8">
        <FramePhoto shot={mainShot(c)} alt={`Lentes ${f.name} color ${c.name.toLowerCase()}`} sizes="(min-width: 640px) 576px, 90vw" eager />
      </div>
      <p className="small muted">Colores: {f.colors.map((x) => x.name).join(", ")}</p>
    </Stub>
  );
}
