// Shape landing; copy in src/data/guides.ts (SHAPES).
import { ShapePage } from "@/components/ShapePage";
import { shapeMetadata } from "@/lib/route-meta";

export const metadata = shapeMetadata("cuadrados");
export default function Page() {
  return <ShapePage id="cuadrados" />;
}
