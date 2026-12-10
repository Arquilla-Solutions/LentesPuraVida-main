// Content in src/data/guides.ts (SEO/AEO pass, branch seo).
import { GuidePage } from "@/components/GuidePage";
import { guideMetadata } from "@/lib/route-meta";

export const metadata = guideMetadata("/guias/distancia-pupilar");
export default function Page() {
  return <GuidePage path="/guias/distancia-pupilar" />;
}
