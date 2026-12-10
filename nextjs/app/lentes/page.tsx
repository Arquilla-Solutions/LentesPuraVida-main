import { ProductCard } from "@/components/ProductCard";
import { FRAMES, modelCount } from "@/lib/catalog";
export const metadata = {
  title: "Lentes recetados: todos los modelos",
  description: "Todos los lentes recetados de Lentes Pura Vida, hasta 60% menos que en la óptica, con envío a toda Costa Rica.",
  alternates: { canonical: "/lentes" },
};
// Phase 1: the plain grid. Filters, sorting and chips come in Phase 2.
export default function Page() {
  return (
    <div className="wrap stub">
      <h1>Todos los lentes</h1>
      <p className="lead">{modelCount} modelos, $30 o $45 sin graduación. Los lentes graduados se cotizan según su receta.</p>
      <div className="card-grid mt-6">{FRAMES.map((f, i) => <ProductCard key={f.slug} frame={f} eager={i < 4} />)}</div>
    </div>
  );
}
