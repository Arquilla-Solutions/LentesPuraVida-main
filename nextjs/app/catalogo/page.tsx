// /catalogo: the same catalog as /lentes (alias for people who type it). Canonical points at /lentes.
import { CatalogPage } from "@/components/catalog/CatalogPage";
import { OG_BASE, alternatesFor } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Lentes recetados en Costa Rica: todos los modelos | Lentes Pura Vida" },
  description: "Todos los lentes recetados de Lentes Pura Vida, de plástico y metal, hasta 60% menos que en la óptica. Envío a toda Costa Rica; le cotizamos según su receta.",
  alternates: alternatesFor("/lentes"),
  openGraph: { ...OG_BASE, url: "/lentes", title: "Lentes recetados: todos los modelos", description: "Lentes recetados hasta 60% menos que en la óptica, con envío a toda Costa Rica." },
};

export default function Page() {
  return <CatalogPage />;
}
