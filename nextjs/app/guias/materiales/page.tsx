// Content in src/data/guides.ts (SEO/AEO pass, branch seo).
import { GuidePage } from "@/components/GuidePage";
import { guideMetadata } from "@/lib/route-meta";

export const metadata = guideMetadata("/guias/materiales");
export default function Page() {
  return <GuidePage path="/guias/materiales" />;
}
