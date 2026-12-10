// Content in src/data/guides.ts (SEO/AEO pass, branch seo).
import { GuidePage } from "@/components/GuidePage";
import { guideMetadata } from "@/lib/route-meta";

export const metadata = guideMetadata("/lentes-y-tratamientos/lentes-de-sol-graduados");
export default function Page() {
  return <GuidePage path="/lentes-y-tratamientos/lentes-de-sol-graduados" />;
}
