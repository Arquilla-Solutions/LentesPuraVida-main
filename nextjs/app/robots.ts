// Same rules as ../public/robots.txt, plus the AI search crawlers (Sebastian's call in SEO_PLAN.md Phase 3: be
// visible in ChatGPT Search, Perplexity and Google AI Overviews). Each named bot gets the same private paths blocked
// as everyone else, because a named group replaces the * group for that bot.
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const PRIVATE_PATHS = ["/404", "/admin", "/api/", "/checkout", "/carrito", "/pedido-recibido", "/pv-data/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      // AI search and answer engines: allowed.
      { userAgent: "OAI-SearchBot", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: "PerplexityBot", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: "Google-Extended", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: "ClaudeBot", allow: "/", disallow: PRIVATE_PATHS },
      // Bulk training crawlers: still blocked.
      { userAgent: "GPTBot", disallow: "/" },
      { userAgent: "CCBot", disallow: "/" },
      { userAgent: "anthropic-ai", disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
