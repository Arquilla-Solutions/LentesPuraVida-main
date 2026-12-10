# Lentes Pura Vida on Next.js (vinext, Cloudflare Workers): build notes

Model: claude-opus-5-5 (Claude Code 2.1.296, `--model claude-opus-5-5 --effort high`; confirmed in the session init and a test call).
Branch `nextjs`, folder `nextjs/`. Phase 1 finished 2026-12-10. Local only: nothing is deployed, pushed or written to the real D1.
The Astro site in the parent folder is untouched and still the live reference.

## What exists (Phase 1)
- **Home page, finished:** savings hero with frame-only photos, plain-text trust strip, category tiles (Mujer, Hombre, Unisex),
  8 favorite frames, how it works in 3 steps, lens options (no prices), "¿Por qué cuestan menos?" price comparison,
  the $10 exam promo, the six testimonials, FAQ (6 questions, FAQPage JSON-LD), and one dark closing band.
  Organization + WebSite JSON-LD in the layout. One h1. One primary button per screen.
- **Design system:** `app/globals.css` (tokens, type scale, buttons, components) and `src/components/`: Header (sticky,
  phone menu, cart icon placeholder), MobileMenu, Footer, Button (primary, secondary, tertiary), Badge, Section and SectionHead,
  ProductCard, FramePhoto, TrustStrip, Reveal (motion), Faq, JsonLd, Stub.
- **Stub pages that render** (so no live URL 404s): /lentes, /lentes/mujer|hombre|unisex, the 28 /lentes/<frame>,
  /como-funciona, /lentes-y-tratamientos, /sobre-nosotros, /envios-y-garantia, /privacidad, /carrito, /checkout,
  /pedido-recibido, and the 404 page. The catalog and category stubs already show the real card grid.
- **Server spikes:** POST /api/order (env + local D1 + JSON body, saves nothing, answers 501 `phase1`),
  GET /api/admin/orders and /admin behind the Access JWT gate (`proxy.ts` + a second check in each route).
- **Data pipeline:** `scripts/build-catalog.mjs` writes `src/data/catalog.generated.json` and `public/frames/`.
- **Tests:** `tests/access.test.ts` (18 cases, copied from the Astro site and run against the Next.js copy of access.ts).
- `src/lib/offer.ts`: dormant "2do par" rule, OFF, imported nowhere (see "Offer" below).

Note: a second Claude session built parts of this folder in parallel by mistake before standing down. Its pieces were
kept after review: `proxy.ts`, `src/lib/server/admin.ts`, `src/lib/{site,catalog,whatsapp}.ts`, `src/data/reviews.ts`,
the two API routes, `app/admin/page.tsx`, and the `tsconfig` pin in `vite.config.ts`.

## How to run
All commands from `nextjs/`.

| What | Command |
|---|---|
| Install | `npm install` |
| Local D1 (once) | `npm run db:migrate:local` (applies `../migrations` 0001 + 0002 to `.wrangler/state`; never `--remote`) |
| One test order row | `npm run db:seed:local` (inserts LPV-TEST1 locally) |
| Secrets | `cp .dev.vars.example .dev.vars` (Turnstile TEST secret, dummy RATE_SALT, no Meta token) |
| Dev (workerd via the CF Vite plugin) | `npm run dev` then http://localhost:5173 |
| Build (prerenders 42 routes) | `npm run build` |
| Run the built Worker | `npm run start` then http://localhost:8787 (uses `--persist-to .wrangler/state`, so it sees the same local D1 as dev) |
| Rebuild catalog + photos | `npm run catalog` (about 90 s) |
| Tests | `npm test` |
| Typecheck | `npm run typecheck` |
| Screenshots | with a server running: `BASE=http://localhost:8787 npm run shots` |

No deploy script on purpose. Kill dev servers by PID from `ps`, never `pkill -f wrangler`.

## vinext feature check (all run on workerd locally, dev and `build && start`)

| # | Feature | Result | Notes |
|---|---|---|---|
| 1 | D1 binding `DB` | PASS | `wrangler.jsonc` binds `lentes_orders` (real id kept, only `--local` used), `migrations_dir: ../migrations`. Route handlers read it with `import { env } from "cloudflare:workers"`. Found: `npm run start` runs from `dist/server/` and used its own empty `.wrangler` (500 "no such table"); fixed with `--persist-to .wrangler/state`. |
| 2 | POST /api/order | PASS | Reads JSON body (16 KB cap), local D1 (orders count + table list), env (`TURNSTILE_SECRET`, `RATE_SALT` present, no Meta token). GET gives 405. A cross-origin POST is refused 403 by vinext itself before our `sameOrigin` check. |
| 3 | Access guard for /admin and /api/admin | PASS (deny path at runtime, allow path by unit tests) | `proxy.ts` (Next 16 name for middleware) decodes, collapses slashes and lower-cases the path, then runs the same JWT check as `../functions/_lib/access.ts`. 403 for /admin, /api/admin/orders, /%61dmin, /ADMIN, /admin%2fx, /api/%61dmin/orders, with no token or a fake one. //admin and /admin/ get 308 to /admin, then 403. The signed-token allow path is covered by the 18 unit tests (a real Access token cannot be made locally). Each admin route checks again. |
| 4 | Static images, next/image, cache headers | PASS | `images.unoptimized`. Product photos use our own `<picture>` (AVIF 320w + 640w, WebP fallback, real width/height). `/frames/*`, `/fonts/*` and `/_next/static/*` skip the Worker (`run_worker_first`) and get `public, max-age=31536000, immutable` from `public/_headers`. Found: hashed `/_next/static` files came back `max-age=0` until added to `_headers`. Prerendered HTML: `s-maxage=31536000, stale-while-revalidate`. |
| 5 | sitemap.ts, robots.ts, Metadata API, JSON-LD | PASS | `/sitemap.xml` lists the same 38 URLs as today. `/robots.txt` has the same rules as `../public/robots.txt`. Title, description, canonical, OG and Twitter per page. Found: a page-level `openGraph` replaces the layout's, so pages spread `OG_BASE` (`src/lib/seo.ts`). JSON-LD is a server component (`<` escaped). |
| 6 | Redirects + prerender | PASS | `/lentes/ninos` 302 to /lentes (`statusCode: 302` in next.config). `/lentes/` and `/lentes/bandon/` 308 to no slash. Build prerenders 42 routes (all 38 sitemap URLs plus carrito, checkout, pedido-recibido, 404). `generateStaticParams` with `dynamicParams = false` for /lentes/[slug]. |
| 7 | motion in a client component under RSC | PASS | `Reveal` uses `motion/react` (LazyMotion + `m`), `MotionConfig reducedMotion="user"`, CSS forces it visible for reduced motion and in a `<noscript>`. No hydration or console errors. |

Other findings:
- `vite.config.ts` must pin `tsconfig: "./tsconfig.json"`, or Vite walks up to the Astro `../tsconfig.json` and dev fails.
- workerd in node_modules is 2026-12-01, so `compatibility_date` is 2026-12-01 (later dates are refused).
- `react-dom` `preload()` in the root layout did not output font preloads; plain `<link rel="preload">` in `<head>` works.
- JavaScript on the home page is about 191 KB gzip (React 19 + the vinext router about 150 KB, motion about 34 KB).
  The design brief asked for under 30 KB, which no React framework can meet. If Lighthouse on a slow phone needs it,
  Phase 2 can swap Reveal for CSS scroll-driven animations (saves about 34 KB).
- Nothing critical failed, so there is no case for OpenNext. vinext covered every Phase 1 need.

**Hosting decision for Sebastian:** today's production is the Cloudflare Pages project `lentespuravida` (Astro).
vinext builds a Cloudflare Worker, not a Pages project. Going live means a new Worker (here named `lentespuravida-next`)
bound to the same D1, with the same Turnstile and Access settings, then moving the custom domain from Pages to the
Worker. Access must also cover the Worker's routes. This is a cutover, not a push.

## Data pipeline and spreadsheet facts
- Source sheet: Google Sheet "catalogo_lentes_pura_vida" (EyeBuyDirect, April 2026; the brief says 34 frames).
  `../src/data/products.ts` (the Spanish copy the pipeline reads) has **32 frames**. The 2 missing from the sheet are not in the repo.
- **28 frames have photos** and are shown. Hidden (no photos): Dinah, Dutchess, Brick Lane, Bound.
- **Kids:** only Bound, which has no photos. No Niños category; /lentes/ninos redirects to /lentes.
- **57 colorways**, each with front, side and top (171 views; the design brief counted 56). People photos ("On Man",
  "on woman", "on male", "men"...) never match the view rule and are never copied.
- Categories use the same rule as `../src/lib/catalog.ts`. Every visible frame is "Hombre / Mujer", so Mujer, Hombre and Unisex each show all 28.
- Folder quirks handled: mixed case, "Matte Tortiose" spelling, "-side" with no space, "side .avif", a single-color
  frame with files in the frame folder (Potter), and November "Brown" also holding "November Clear" files (the file
  that matches the folder color wins).
- Every supplier photo has a #F6F6F6 background (measured 245 to 246). The pipeline lifts it to pure white so CSS
  `multiply` melts it into our cream panels. Output: 513 files, 3.9 MB (AVIF 640, AVIF 320, WebP 640 per view).
- Supplier ratings are used only to choose the "favorites" (a `featured` flag). No rating or review count is copied into the JSON, the pages or JSON-LD.

## Design direction
Light, warm and editorial: white and cream pages, navy ink and navy buttons, the logo green as the one accent (savings,
checks, tags) and gold only for stars. Headings in Fraunces Soft, a warm soft serif; text in Figtree. Both are
self-hosted WOFF2 files reused from the Astro site, with metric-matched fallbacks so the font swap does not move layout.
The frames are the hero. They sit large on warm panels and lean slightly, like a flat lay on a table. It should feel
like a bargain through pride in the price, not shouting: "$30" in a navy medallion, "hasta 60% menos" in the headline, and the
óptica comparison set calmly beside it. Phone first (390px), two-column layouts from 900 to 1024px, max content width 1240px.

## Offer
Dropped by Sebastian on 2026-12-10. Nothing customer-facing. `src/lib/offer.ts` keeps the rule dormant (`enabled: false`,
imported nowhere, no tests): sort pairs by frame price, highest first, and every 2nd pair (index 1, 3, 5...) gets 20% off
its frame price. It can come back later only with his yes.

## Decisions and confirmations for Sebastian
1. **"Más de 1.000 opiniones"** is shown in the trust strip and next to the testimonials (constant `REVIEWS_LABEL` in
   `src/lib/site.ts`). The repo only backs **4,9 from 127 store reviews**. Confirm the 1.000 figure before launch or change
   the constant. JSON-LD keeps the backed 4,9 / 127.
2. **Hosting cutover**, Pages to Worker (see above).
3. **Testimonials:** the brief says six. `../src/data/reviews.ts` has a seventh ("Familia Vargas"), which is left out. Add it back?
4. **Delivery time:** the FAQ keeps the site's "10 a 14 días hábiles". The supplier research says 2 to 3 weeks door to door.
5. **Same-day quote:** removed on purpose ("el mismo día" and "hoy mismo" are open questions). The copy says "una persona le cotiza el total".
6. **"Guía rastreable"** is not used. The copy says "Le avisamos cuando esté en camino".
7. **Photos** are all EyeBuyDirect's. Get the rights confirmed, or use your own shots before ads.
8. **"Hecho en EE.UU."** stays as written (the lenses are US-made).
9. The cards show "En óptica $80+ / $110+" (the comparison prices from products.ts, the same claim as the home comparison).

## Phase 2 plan (concrete)
1. **Catalog + filters:** /lentes and the categories with chips, a filter sheet (shape, material, color family; same rules as `../src/lib/catalog.ts`), sort, URL state, counts.
2. **Product page:** angle gallery (front, side, top) with swipe and thumbnails, color swap (updates photos, URL `?color=`), tap-to-zoom,
   sizes table, "Su cotización incluye" list (`../src/data/includes.ts`), details in folded sections, related frames, and a sticky phone bar. Product + BreadcrumbList JSON-LD (no per-frame ratings).
3. **Cart:** a client store (localStorage, same shape as `../src/lib/cart.ts`), a drawer and /carrito, several pairs, lens type and extras per pair (no prices),
   the second-pair nudge (`../src/lib/upsell.ts`, no discount), antirreflejo for all, and the free-shipping copy (the bar stays off, as today).
4. **Lens options stack:** the lens builder from `../src/components/LensBuilder.astro` (type, then extras), shared by the product page and the cart.
5. **Checkout:** contact, province and canton, receta per pair (typed, by WhatsApp, or none; `RxFields`), payment preference (SINPE Móvil or transferencia),
   Turnstile (test keys locally), the WhatsApp prefill with the LPV-XXXX ref and UTM, then /pedido-recibido.
6. **Full /api/order port:** `../functions/api/order.ts` + `_lib/validate.ts`, `guards.ts`, `capi.ts`, with an identical contract (same body, same answers),
   same-origin and JSON checks, the 16 KB cap, the D1 rate limit, Turnstile with hostname and action, catalog price recompute on the server, and Meta CAPI in `waitUntil`.
   No discount fields (the offer is dropped). Any D1 change is an additive migration in `../migrations` (shared with the Astro site).
6b. **Order email via Resend (Sebastian, 2026-12-10; NOT Zoho, nothing from Zoho exists in the old code to port).**
   In /api/order, only after the D1 save succeeds, inside `ctx.waitUntil` next to CAPI: `fetch("https://api.resend.com/emails")`
   (no SDK), `Authorization: Bearer RESEND_API_KEY`, from `ORDER_EMAIL_FROM`. One email to the customer if the form collects an
   email (today's form has no email field: add an optional one at checkout, additive to the contract), plus an internal copy
   to `ORDER_EMAIL_TO`. Copy in Spanish under the copy rules: order ID, frame, color, lens options, frame price per pair, and
   "le cotizamos el total por WhatsApp". FAIL SOFT: missing key/vars or a Resend error only logs; the order still saves, the
   201 {ok, ref} answer is unchanged, confirmation and WhatsApp still work. Tests: unit test with mocked fetch (payload,
   headers, error path) and a local run with NO key proving the fail-soft path. Never send real emails from the box.
   Config: secret `RESEND_API_KEY` (.dev.vars, `wrangler secret put` at cutover), vars `ORDER_EMAIL_FROM`, `ORDER_EMAIL_TO`
   (placeholders in wrangler.jsonc and .dev.vars.example). Resend account and DNS are handled separately.
7. **Confirmation:** /pedido-recibido with the order ID, next steps (`NEXT_STEPS` without the tracking promise) and the WhatsApp button with the prefilled message.
8. **Admin board port:** /admin and /api/admin/* (list, detail, PATCH stages and fields), plain JS, no innerHTML with data, a strict CSP,
   and board files served only through the guarded route (never from `public/`). Re-run the path-trick checks after the port.
9. **All 38 URLs + redirects:** keep the same slugs. Recheck against `/workspace/out/lentes-prelaunch/live-sitemap-paths.txt` and `live-pages.txt`; noindex on carrito, checkout and pedido-recibido.
10. **SEO per page:** titles of about 60 characters, descriptions of about 155, canonical, OG without fixed prices, JSON-LD per page type, and the full content pages ported from Astro.
11. **Performance:** Lighthouse 90+ on a phone for home, catalog and a product page (consider CSS-only Reveal, LCP image preload, a smaller hero).
12. **E2E on local D1:** Playwright test orders with 1 pair and a normal multi-pair order (mixed $30/$45, a per-pair receta, all three receta modes). Check rows, items and events in D1 and on the board.
13. **Screenshots** at milestones only: 390 and 1440 for home, catalog, product, cart, checkout and confirmation.

## Screenshots (Phase 1)
`/workspace/out/lentes-nextjs/shots/` (copies in `/workspace/lentes-artifacts/nextjs-shots/`): `home-390.png`, `home-1440.png`,
`home-390-fold.png`, `home-1440-fold.png`. One pass, then one retake after fixing grey photo boxes, phone card ghosting
(touch emulation matched the hover swap) and the compare-price line wrapping on phone cards.
