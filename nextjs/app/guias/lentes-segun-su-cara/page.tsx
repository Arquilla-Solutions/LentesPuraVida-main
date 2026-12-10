// Content in src/data/guides.ts (SEO/AEO pass, branch seo).
import { GuidePage } from "@/components/GuidePage";
import { guideMetadata } from "@/lib/route-meta";

export const metadata = guideMetadata("/guias/lentes-segun-su-cara");
export default function Page() {
  return <GuidePage path="/guias/lentes-segun-su-cara" />;
}
