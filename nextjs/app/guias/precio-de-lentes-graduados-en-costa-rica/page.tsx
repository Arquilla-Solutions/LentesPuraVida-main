// Content in src/data/guides.ts (SEO/AEO pass, branch seo).
import { GuidePage } from "@/components/GuidePage";
import { guideMetadata } from "@/lib/route-meta";

export const metadata = guideMetadata("/guias/precio-de-lentes-graduados-en-costa-rica");
export default function Page() {
  return <GuidePage path="/guias/precio-de-lentes-graduados-en-costa-rica" />;
}
