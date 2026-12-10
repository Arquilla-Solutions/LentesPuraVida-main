import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Same as today: /lentes/ and /lentes/bandon/ answer 308 to the no-slash URL.
  trailingSlash: false,
  // Metadata always in <head> (no streamed <title>/<meta> in <body>), for every visitor and for the prerender.
  htmlLimitedBots: /.*/,
  // Frame photos ship as our own AVIF/WebP variants (scripts/build-catalog.mjs); no optimizer.
  images: { unoptimized: true },
  async redirects() {
    return [
      // Niños has no visible frames yet (Bound has no photos). Same 302 as ../public/_redirects.
      { source: "/lentes/ninos", destination: "/lentes", statusCode: 302 },
    ];
  },
  async headers() {
    return [
      // Security headers (CSP, HSTS, ...) are NOT here: vinext drops config headers on prerendered pages.
      // worker.ts stamps them on every Worker response instead (src/lib/security-headers.ts).
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }, { key: "Cache-Control", value: "no-store" }] },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }, { key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
