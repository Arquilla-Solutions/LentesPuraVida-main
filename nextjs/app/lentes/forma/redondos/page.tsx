// Shape landing; copy in src/data/guides.ts (SHAPES).
import { ShapePage } from "@/components/ShapePage";
import { shapeMetadata } from "@/lib/route-meta";

export const metadata = shapeMetadata("redondos");
export default function Page() {
  return <ShapePage id="redondos" />;
}
