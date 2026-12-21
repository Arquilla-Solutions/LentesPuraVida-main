# Lentes Pura Vida on Next.js (vinext, Cloudflare Workers): build notes

> 2026-12-20, branch `seo-and-posthog-dec20`: SEO Phase 1 (cm-repo SEO_PLAN.md) + PostHog (POSTHOG_TRACKING_PLAN.md).
> Not committed, not deployed.
> - Edge cache: vinext keeps its page cache in each isolate's memory; a cold-isolate MISS went out as
>   `no-store, must-revalidate`, which is why catalog/frame pages looked uncacheable. `src/lib/edge-cache.ts` (called by
>   worker.ts) sets `public, s-maxage=3600, stale-while-revalidate=86400` by path on every public page and forces
>   no-store on /carrito, /checkout, /pedido-recibido, /api, /admin, /pv-data.
> - vinext always writes the root canonical without its slash; app/page.tsx renders its own canonical + hreflang links
>   with `HOME_URL` (React hoists them into head) and sets no `alternates`.
> - Product JSON-LD: WebP image array (3 views of the first color), `validFrom` (`OFFER_VALID_FROM`), `shippingRate` 0
>   (shipping is inside the WhatsApp quote), `MerchantReturnPolicy` = MerchantReturnNotPermitted + free defect
>   replacement (the site promises no return window). Organization is `["Organization", "OnlineStore"]`.
> - Category pages still filter on the server (`framesIn`), but all 28 frames are tagged "Hombre / Mujer", so the three
>   lists match until the spreadsheet marks frames for one group. Each category now shows its own intro line.
> - PostHog: `src/lib/posthog.ts` (slim build + Analytics/SessionReplay extension bundles, lazy after idle, key from
>   `NEXT_PUBLIC_POSTHOG_KEY` at build time, empty = no-op, never on /admin, props scrubbed of PII). Proxy
>   `src/lib/posthog-proxy.ts` (/pv-data -> us.i / us-assets.i.posthog.com, cookies stripped). The two lazy chunks are
>   about 59 KB + 65 KB gzip: extension-bundles.js is pre-minified without pure annotations, so unused extensions
>   are not tree-shaken. CSP unchanged (all same origin); check the recorder in a browser once a real key exists.
> - The catalog FAQ block (FAQPage) was dropped by the Warby redesign (d5980f4); seo.check.mjs no longer expects it.
> - Results: typecheck clean, `npm test` 131/131, build clean, test:seo, test:urls, test:security all pass locally.

> 2026-12-18, branch `redesign/warby-consumer-first`: locked Brand Style Guide + confirmed product truths.
> - Palette: white canvas; cool gray #F5F5F7 bands, photo tiles and subtle cards (`--color-surface`, class
>   `.section--gray`); hairlines #E5E7EB, button outlines #CBD5E1; body #1F2937, muted #5B6472; azul marino suave
>   #163A5F (`--color-navy`, hover #0F2B47) for headings, links, secondary buttons, the footer and the bands; green
>   #06633C (hover #054E2F, tint #EBF5F0) for primary buttons and active accents only; gold #C59B27 only on stars
>   (#E8C97A on the footer). No cream or beige anywhere (also the order email and the /admin board).
> - Type: Figtree only. Newsreader files, @font-face, preload and `--font-serif` removed. Headings 700/600 navy with
>   negative tracking; body 400, 1.6 leading; prices 600 tabular navy.
> - Truths: every order includes a bolsita de microfibra (no estuche, no paño); anti-rayones, UV and the rest are
>   optional paid extras (`LENS_COATINGS`, never "included"); delivery `DELIVERY` = "1 a 3 semanas (7 a 21 días)",
>   JSON-LD transitTime 7 to 21 days. `RATING_BREAKDOWN` and the rating bars are gone.
> - Reviews (home + product page): one row, slow left-to-right CSS marquee (50s, translate3d, list rendered twice,
>   copy aria-hidden), mask-image edge fades, pauses on hover/focus/touch hold; reduced motion = swipe scroller.
> - Guards in `tests/seo.test.ts`: banned estuche/paño, old delivery times, "included coating" claims, warm hexes and
>   serif fonts. Typecheck clean, `npm test` 98/98, build clean; 9 pages at 390 and 1440: no overflow, tap targets
>   44px+, no text under 14px.

> 2026-12-15, branch `ui-polish-dec15` (from `checkout-steps-dec15`): full visual polish pass. Plan, design system
> and the numbered list of what was found and changed: `UI_POLISH_PLAN.md`. Look and motion only: no copy, flow,
> order, API, Turnstile, email or tracking change.
> - Brand applied: every filled button is green #06633C with white text (white with green text on green bands).
>   Amber/orange (#F5A524, #E39212) is gone from buttons, badges, tiles and notes. Gold only for review stars
>   (`--color-star` #B07A0A, light #E8C97A on the footer). Navy #13162A text, warm cream #F7F4EF surfaces.
> - Type: Figtree only (self-hosted), weights 400/600/700, body 17px, nothing under 14px. Gutter 20px on phones.
>   Radii 8/12/16. Fields 52px, tap targets 44px or more.
> - Motion (off under reduced motion): scroll reveal for sections and cards (`.rv`, SiteRuntime; only below the
>   first screen, so nothing blinks and filtered cards are never hidden), lens panel steps slide by direction,
>   drawer / phone menu / filter sheet / lens panel animate open AND close (`src/lib/use-presence.ts`), button lift
>   and 0.98 press, swatch pop, mega menu fade.
> - Phone product page: thumbnails hidden under 1024px (swipe + dots stay), photo 3:2, so price, colors and
>   "Escoger lentes" fit the first screen; the sticky bar is one line.
> - Screenshots: `scripts/ui-shots.mjs` (every page, menus, filter sheet, sticky bar, zoom) + `scripts/flow-shots.mjs`
>   (lens panel, cart, checkout, confirmation; one LOCAL order per width). Before/after at 390 (2x) and 1440:
>   `/workspace/research/ui-polish-dec15/{before,after}/`. Build, typecheck, `npm test` 92/92 pass; no page errors,
>   no horizontal overflow; no "armaz", "montura", "rastre" or "tracking" in rendered copy.

> 2026-12-15, branch `checkout-steps-dec15`: product page, lens panel, cart, 3-step checkout and top menu rebuilt
> EyeBuyDirect style. What changed and how per-pair lens data maps to the order: `CHECKOUT_STEPS_NOTES.md`.
> Sections below that describe the old buy box (lens radios + extras) and the one-page checkout are superseded.

Model: claude-opus-5-5 (Claude Code 2.1.296, `--model claude-opus-5-5 --effort high`; confirmed in the session init and a test call).
Branch `nextjs`, folder `nextjs/`. Phase 1 and Phase 2 done 2026-12-10. Local only: nothing is deployed, pushed or written to
the real D1, and no real email is sent. The Astro site in the parent folder is untouched except one additive migration
(`../migrations/0003_order_email.sql`), which it ignores.

## What exists
- **Every page of the store** (Spanish, usted, copy rules applied):
  - `/` (retail redesign, 2026-12-10, see "Design direction"): rotating promo banners, trust badges, quick links,
    "Los más vendidos" and "Ofertas de hoy" rows, shop by shape, by price, category tiles, the $10 exam and free
    shipping promo tiles, how it works, the 7 testimonials, help strip + FAQ, and an SEO text block.
  - `/lentes` plus `/lentes/mujer`, `/lentes/hombre`, `/lentes/unisex`: category chips, filters (shape, material, color family,
    frame price) with counts, sort, URL state (`?forma=&material=&color=&precio=&orden=`). `precio` (30 / 45) is a pure UI
    filter added for the home price tiles, same pattern as the others. Desktop has a side column, phone a bottom sheet.
    `/lentes/ninos` answers 302 to `/lentes`.
  - `/lentes/<frame>` (28, same slugs as today):
    - angle gallery (front, side, top) with swipe, thumbnails and tap-to-zoom
    - color swap that keeps `?color=` in the URL
    - frame price and the óptica comparison
    - lens type, then stackable extras, with no prices (fotocromáticos and polarizados exclude each other)
    - Agregar al carrito and Preguntar por WhatsApp
    - "Su cotización incluye", sizes, folded details, related frames, and a sticky phone bar
    - Product + BreadcrumbList JSON-LD, with no per-frame rating
  - Cart: a drawer (opens on add and from the header bag) and `/carrito`. Multiple pairs, quantity, Editar (color, lens type,
    extras), Quitar with Deshacer. The "¿Otro par para la casa, el carro o la familia?" nudge carries no discount.
    Frame subtotal only, plus the line that a person quotes the full total by WhatsApp. Free shipping is shown as copy
    only ($300), and the progress bar stays off.
  - `/checkout`:
    - the pairs and the "antirreflejo a todos sus pares" add-on
    - receta per order and optionally per pair: typed, by WhatsApp or none, with "¿Para quién?"
    - name, WhatsApp, an optional email, province and canton
    - SINPE Móvil or transferencia
    - Turnstile (site key from the Worker env)
    - WhatsApp opens from the tap, the order POSTs to /api/order, and the Pixel Lead fires only after the save
      (eventID = order code)
  - `/pedido-recibido`: big order code with copy, a WhatsApp button with the whole order prefilled (always shown;
    WhatsApp also auto-opens from the checkout tap like today), next steps ("2 a 3 semanas", "Le avisamos cuando esté en
    camino", pay after the quote), and the summary.
  - Content pages ported from Astro and fixed in place: `/como-funciona` (4 steps, no-receta box, all 11 FAQ with FAQPage
    JSON-LD, links like `#receta` open the answer), `/envios-y-garantia`, `/lentes-y-tratamientos`, `/sobre-nosotros`, and
    `/privacidad` (covers the order database, Pixel, the server Lead and now the order email via Resend).
  - Real 404 page. noindex on carrito, checkout and pedido-recibido.
- **/api/order**: a full port of `../functions/api/order.ts` with `_lib/validate.ts`, `guards.ts`, `capi.ts` and `http.ts`.
  - The contract is identical: same body, 201 `{ok, ref}` for a new order, 200 `{ok, ref}` for a repeated ref, and
    `{ok:false, error}` with 400/403/415/429/500/503.
  - One additive field: an optional `email`, stored in `orders.email` by migration 0003.
  - Checks, in order: same-origin + JSON, 16 KB cap, per-IP rate limit (D1, RATE_SALT hash), Turnstile (same hostname/action
    rules), site-wide cap, dedupe on ref, server-side price recompute (`src/data/price-list.generated.ts`, all 32 frames in
    products.ts), then a batch insert into orders + order_items + order_events.
  - After the save, in the background: Meta CAPI Lead (only with `META_CAPI_TOKEN`, event_id = ref) and the Resend emails.
- **Background work:** `after()` from `next/server`, which vinext hands to the Worker's `ctx.waitUntil` (vinext docs,
  "migrating from OpenNext"). Outside App Router code, `import { waitUntil } from "cloudflare:workers"` does the same.
- **Order email (Resend, `src/lib/server/email.ts`):** `fetch("https://api.resend.com/emails")` with `Authorization: Bearer`.
  - One email goes to the customer if they gave an address, and one internal copy to `ORDER_EMAIL_TO` (with reply-to the customer).
  - Content (Spanish): order ID, each pair's frame, color, lens options and frame price, the frame subtotal, that a person
    quotes the total by WhatsApp, SINPE/transferencia, "2 a 3 semanas", and no tracking promise.
  - FAIL SOFT: a missing key, sender or recipient, a Resend error or a throw only logs one line (`order email skipped|failed
    ref=...`) and never changes the order answer.
  - Config: secret `RESEND_API_KEY` (empty locally; `wrangler secret put` at cutover), vars `ORDER_EMAIL_FROM`
    (`Lentes Pura Vida <pedidos@lentespuravida.com>`) and `ORDER_EMAIL_TO` (empty: his address goes here).
  - The Resend account and the domain DNS (SPF/DKIM for lentespuravida.com) are his to set up.
- **Admin board:**
  - `/admin` serves the Astro board (`admin/`, copied; adds the email, internal wording without "montura").
  - The board is packed by `scripts/admin-assets.mjs` into `src/lib/server/admin-assets.gen.ts` and served only by
    `app/admin/[[...path]]/route.ts` with the strict board CSP. Nothing is in `public/`.
  - `/api/admin/meta`, `/api/admin/orders` and `/api/admin/orders/:id` (GET, PATCH with history) are ported.
  - Deny by default: `proxy.ts` (path decoded, slashes collapsed, lower-cased) plus a second Access JWT + ADMIN_EMAILS check
    in every route. Writes must be same-origin JSON.
  - Path tricks re-checked: /%61dmin, /ADMIN, /admin%2fboard.js, /api/%61dmin/orders, /Api/Admin/orders all get 403.
- **Site runtime (`src/components/SiteRuntime.tsx`):**
  - Ad source (utm/fbclid/gclid) in sessionStorage, as today.
  - WhatsApp quote links get an LPV ref code on tap.
  - Pixel 3281712312220105: PageView is loaded when the browser is idle; ViewContent, AddToCart, InitiateCheckout, Contact
    and Lead (only after the save) fire as on the Astro site.
  - The scroll reveal is CSS plus one IntersectionObserver. The `motion` dependency is removed and reduced motion is honored.
- `src/lib/offer.ts`: dormant "2do par" rule, OFF, imported nowhere, no tests.

## How to run
All commands from `nextjs/`.

| What | Command |
|---|---|
| Install | `npm install` |
| Local D1 | `npm run db:migrate:local` (applies `../migrations` 0001 to 0003 to `.wrangler/state`; never `--remote`) |
| Secrets | `cp .dev.vars.example .dev.vars` (Turnstile TEST secret + TEST site key, dummy RATE_SALT, empty RESEND_API_KEY, no Meta token) |
| Dev (workerd) | `npm run dev` then http://localhost:5173 |
| Build (packs the board, prerenders 41 routes) | `npm run build` |
| Run the built Worker | `npm run start -- --local-upstream localhost:8787` then http://localhost:8787 (`--persist-to .wrangler/state`: same local D1 as dev). Without `--local-upstream`, the custom-domain routes make local requests look like lentespuravida.com and every local order is refused by Turnstile (403) |
| Catalog + photos + route files | `npm run catalog` (about 90 s) |
| Unit tests | `npm test` |
| Typecheck | `npm run typecheck` |
| URL / SEO / admin-refusal check | server running, then `BASE=http://localhost:8787 npm run test:urls` |
| E2E orders | server running with its log in a file, then `BASE=http://localhost:8787 START_LOG=<log> npm run test:e2e` |
| Security headers + CSP in a browser | server running, then `BASE=http://localhost:8787 npm run test:security` |
| Screenshots | server running, then `BASE=http://localhost:8787 npm run shots` |

- No deploy script on purpose.
- Stop servers by the PID or process group you started (`setsid ... & echo $!`, then `kill -- -PGID`) or by port.
  Never a broad `ps | grep | kill`: it can match and kill the Claude Code process.
- After a rebuild, clear `.wrangler/state/v3/cache` while the server is stopped, or the local runtime can serve the old
  prerendered pages.

## Results (2026-12-10, re-run after the retail redesign; production build on the local Cloudflare runtime)

| Check | Result |
|---|---|
| `npm run build` | pass (41 routes prerendered) |
| `npm run typecheck` | pass |
| `npm test` | 77/77 pass after the security sweep (66 before): access 18, validate, guards, capi, tracking, admin-assets, email (Resend with a mocked fetch: payload, headers, both recipients, no-email case, missing key, error status and a throwing fetch) |
| `npm run test:urls` | pass (`tests/urls-last-run.txt`): 38 sitemap URLs + /carrito, /checkout, /pedido-recibido answer 200 with one h1, title at most 70 chars, description at most 165, canonical, JSON-LD, no dollar price in og:description, noindex only where wanted; /lentes/ninos 302; trailing slash 308; unknown paths a real 404; admin pages and APIs 403 without Access (path tricks included); sitemap = the 38 URLs |
| `npm run test:e2e` | pass (`tests/e2e/last-run.txt`) |
| Forbidden words (armazón, armazones, montura, optómetra, tarjeta, rastreable/rastreo, long dashes, "10 a 14") | clean in src, app, admin, scripts |

E2E detail (Playwright with /usr/bin/google-chrome, Meta and wa.me blocked in the browser, Turnstile TEST key):
- **Order 1, 1 pair:** Versus $45 verde mate, visión sencilla + antirreflejo, typed receta, with an email.
  - product, cart drawer, checkout, then 201 and the confirmation shows the ref
  - the WhatsApp button and the auto-opened tab carry the same message: code, frame, color, lens, extras, $45, name,
    typed receta, and the total-quote ask
  - Pixel Lead fires with eventID = ref
- **Order 2, 4 pairs on 3 lines:** Bandon $30 x2 (progresivos + luz azul; the second added from the "Para la casa"
  nudge), November $45 (lectura + fotocromáticos, own typed receta with ADD for "Mamá"), Drums $30 (no estoy seguro, own
  receta: none). Antirreflejo for all, main receta by WhatsApp, no email, transferencia.
  - the cart shows 4 pairs and $135 with no discount
  - 201, and the WhatsApp message has every pair, the per-pair recetas and "Receta (par 1)"
- **API contract:** GET 405, cross-origin 403, non-JSON 415, unknown field 400, same ref again 200 `{ok, ref}` (one order).
- **Local D1:** 2 orders (subtotals 45 and 135, email only on the first, phones normalized), 1 + 3 order_items with catalog
  prices (30 x2, 45, 30), antirreflejo on every pair of order 2, the per-pair recetas, and one "created" event each.
- **Email:** the server log shows `order email skipped ref=<ref> reason=no RESEND_API_KEY` for both orders (fail soft).
- **Admin:** /api/admin/orders, /api/admin/meta and /admin answer 403 without Access.
- **Test orders** stay in the LOCAL database only (`.wrangler/state`, gitignored; refs in last-run.txt, plus the ones from
  the screenshot runs). Nothing is written to Cloudflare.

Lighthouse mobile (lighthouse 12.8.2, `--form-factor=mobile`, connect.facebook.net blocked, `tests/lighthouse-last-run.txt`):

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| / | 94 | 100 | 100 | 100 | 3.0 s | 140 ms | 0 |
| /lentes | 92 | 100 | 100 | 100 | 3.3 s | 90 ms | 0 |
| /lentes/versus | 94 | 100 | 100 | 100 | 3.1 s | 0 ms | 0 |

(Before the redesign: 91 / 91 / 93 performance. The home LCP is now the first banner photo: AVIF preloaded with
fetchpriority high through `react-dom` `preload()`, the other slides lazy, fixed slide sizes so CLS stays 0.)

Client JavaScript is about 195 KB gzip across all routes (React 19 + the vinext router are most of it). Motion is gone.
LCP (about 3.3 s on the simulated slow 4G) is the main thing left to gain from; the hero/gallery image is already
eager with fetchpriority high.

## Security sweep (2026-12-10)
Full report: `SECURITY_SWEEP.md`. No HIGH. Fixed: security headers on every answer (CSP, HSTS 1 year +
includeSubDomains without preload, X-Frame-Options, Referrer-Policy, Permissions-Policy, nosniff) via the new Worker
entry `worker.ts` + `src/lib/security-headers.ts` + `public/_headers`; order colors must be one of the frame's colors
(price list now carries colors); 5 s timeouts on Turnstile siteverify and the Access certs fetch; the confirmation
link accepts only our wa.me link. Unit tests 77/77, `npm run test:security` added. Accepted with reasons: CSP
'unsafe-inline' (vinext prerender inline RSC scripts), npm audit fflate via @vercel/og (not bundled).

## vinext findings (Phase 1 table still holds; new in Phase 2)
- **Config headers are dropped on prerendered pages (vinext 1.4.8):** `next.config.ts` `headers()` never reached
  prerendered or staged answers. Security headers therefore live in `worker.ts` (wraps vinext's handler), not in
  next.config. `wrangler.jsonc` `main` points at `./worker.ts`.
- **Streaming metadata:** vinext streams `generateMetadata` into `<body>` whenever the User-Agent is empty or not a
  "limited bot", and its prerender sends no User-Agent. So prerendered `/lentes/[slug]` pages had `<title>`, description and
  canonical in `<body>`, which Lighthouse flagged and Google ignores for canonical.
  - Fix: `scripts/build-routes.mjs` writes one tiny route file per frame and category under `app/lentes/(generated)/` with
    a static `metadata` object (`src/lib/route-meta.ts`). Static metadata always lands in `<head>`.
  - `htmlLimitedBots: /.*/` in next.config keeps dynamic pages (checkout) in `<head>` too.
- **CSS layers:** Tailwind 4 utilities live in a layer, so unlayered CSS beats them. The site CSS now sits in
  `@layer components` so `mt-*`, `gap-*` and similar utilities work.
- **Full-page screenshots in phone emulation:** Chrome paints the swipeable card tracks mid-fade and keeps the fixed phone
  bar on screen. The live viewport is correct (checked). `scripts/shots.mjs` pins them for the capture only.
- **Hosting (decision below):** vinext builds a Cloudflare Worker, while production is the Pages project `lentespuravida`.

## Data pipeline and spreadsheet facts
- Source sheet: Google Sheet "catalogo_lentes_pura_vida" (EyeBuyDirect, April 2026; the brief says 34 frames).
  `../src/data/products.ts` has **32 frames**. 28 have photos and are shown. Hidden (no photos): Dinah, Dutchess, Brick Lane, Bound.
- Kids: only Bound (no photos), so there is no Niños category.
- 57 colorways x front, side and top. People photos are never copied. Supplier #F6F6F6 backgrounds are lifted to white.
- Outputs: `src/data/catalog.generated.json`, `src/data/price-list.generated.ts` (server prices, all 32), `public/frames/`
  (513 files, 3.9 MB), and `app/lentes/(generated)/` (31 route files).
- No supplier rating or review count anywhere (the rating only picks the "favorites").

## Design direction (retail redesign, 2026-12-10; replaces "light editorial")
Sebastian: the old design "just looks like AI"; he wants it crisp and simple like EyeBuyDirect's home: a dense real
eyewear store with people photos and many small trust assets.
- **Palette (from scratch):** mostly white; ONE brand color = the logo green `#06633C` (kept so the logo never clashes;
  EyeBuyDirect's own banner green is close); ONE warm accent = amber `#F5A524` for buttons, the cart count and badges,
  always with near-black text (`#15171A`) for contrast; cool light gray `#F4F5F6` for photo panels. No cream, beige or
  olive. Footer and promo bar on the brand green (`#044A2C` / `#06633C`).
- **Type:** one sans for everything (Figtree, self-hosted woff2), 800 for headings and prices. Fraunces is no longer
  loaded (the file stays in `public/fonts`, unused).
- **Layout:** promo bar ($300 free shipping, $10 exam), sticky header (logo, claim, WhatsApp number, help, cart), a
  category row (one line on desktop, swipeable on phones). Home sections listed above. Product rows show about 2.2 cards on
  a phone and 5 to 6 on desktop. Buttons 6px radius, cards 10px.
- **Carousels:** `src/components/Rail.tsx`, native scroll-snap (swipe), arrows on desktop, dots, auto-advance only on
  the home banners (6.5 s), paused on hover, focus, touch and hidden tabs, with a pause button; never auto-advances with
  prefers-reduced-motion. No motion library.
- **Trust assets:** one line-icon set (24px grid, 1.6 stroke, brand green) in `Icons.tsx`. Under the banners
  (`TrustStrip`): 4,9 de 5 / Más de 1.000 opiniones, Hecho en EE.UU., Receta revisada / Laboratorio óptico certificado,
  Entrega en 2 a 3 semanas, Pago por SINPE Móvil o transferencia, Soporte por WhatsApp. Next to Agregar al carrito and in
  the cart page and drawer (`TrustList`): SINPE/transferencia, 2 a 3 semanas, WhatsApp, **Garantía de fábrica** (worded as
  /envios-y-garantia backs it: defects replaced at no cost). No satisfaction guarantee: nothing on the site or in CONTEXT
  backs one (open decision below).
- **Merch config in ONE list: `src/data/merch.ts`.** `BANNERS`, `CATEGORY_TILES`, `SHAPE_TILES`, `PRICE_TILES`,
  `PROMO_TILES`. Each entry names a frame + color (frame-only photo) and may set `personPhoto` (a key of `PEOPLE`) +
  `focus` (CSS object-position). Banners and promo tiles use people photos; product, shape, price and category images
  stay frame-only. To use your own model photos later: add them to `scripts/build-people.mjs` (or drop
  `public/people/<key>-<width>.avif|webp`), list them in `PEOPLE`, point `personPhoto` at them. Never the supplier's
  "on man" / "on woman" files.
- **"Los más vendidos"** = the frames the catalog data marks as popular (supplier popularity, `featured`).
  **"Ofertas de hoy"** = the $30 frames plus $45 frames not in the first row, with the existing óptica comparison
  ("En óptica ~~$80+~~", badge "Ahorre $50 / $65" = comparePrice minus price, the same numbers as "Usted ahorra" on the
  product page). No invented discounts, no 2do par.

### People photos (site imagery only; Pexels License: free for commercial use, no attribution required)
Processed by `scripts/build-people.mjs` (sharp crop per slot, AVIF q50 + WebP q72 at the srcset widths) into
`public/people/` (580 KB total for all sizes; a phone loads one 480 or 800 px file per photo).

| File (public/people/) | Used in | Source page | Photographer | License |
|---|---|---|---|---|
| mujer-rizos-{480,800,1200} | Banner 1 (h1, LCP) | https://www.pexels.com/photo/photo-of-woman-wearing-eyeglasses-3762804/ | Andrea Piacquadio | Pexels License |
| hombre-barba-{480,800,1200} | Banner 2 | https://www.pexels.com/photo/confident-man-smiling-in-casual-attire-38536479/ | Karl Forterre | Pexels License |
| senor-sonrie-{480,800,1200} | Banner 3 | https://www.pexels.com/photo/portrait-of-an-elderly-man-smiling-6667746/ | Kampus Production | Pexels License |
| mujer-lentes-{400,700} | $10 exam promo tile | https://www.pexels.com/photo/portrait-of-woman-wearing-glasses-19652516/ | Angel Rondon | Pexels License |
| joven-sonrie-{400,700} | Free shipping promo tile | https://www.pexels.com/photo/man-wearing-black-framed-eyeglasses-2829793/ | Ibraim Leonardo | Pexels License |

All five wear clear prescription-style glasses (no sunglasses), no visible brand logos, no AI images. Unsplash's search
API was blocked from the box, so all are Pexels. Ethnicity is not verified by any caption; the Yaracuy (Venezuela) and
Londrina (Brasil) shots are Latin American by location.

### Visual review loops (real Playwright screenshots of home, product, cart at 390 and 1440, read as images)
1. Loop 1: hero arrow sat on top of the banner copy; trust labels uneven (one ran to 3 lines); the cream "sun" tint read
   as beige; category and price tiles too tall and empty; the shipping tile photo split a face on phones; breadcrumb
   baseline off; the drawer footer squeezed the cart lines. Fixed all (arrows outside the slide, two-line trust labels,
   tints reduced to cool gray, shorter tiles, crumbs aligned, trust list moved into the drawer body).
2. Loop 2: banner, trust row and palette clean; catalog and drawer fine. Left: the shipping tile still cropped the face
   on phones, price tiles still tall on desktop. Fixed (focus point, 2:1 tiles).
3. Loop 3: the narrow phone slot could not show that face at any focus; the price-tile rule lost to a later rule; an
   inline link inflated line spacing on the product page. Fixed (promo tiles stack photo-on-top on phones, rule order,
   inline tertiary link).
4. Loop 4 (home only): promo photos show full faces on phones, price tiles proportioned. Final set: one retake after
   removing an underline the new in-text link rule put on the promo bar.

## Decisions made by Sebastian (2026-12-10)
- "2do par 20% menos" dropped: nothing customer-facing, `offer.ts` dormant.
- **"Más de 1.000 opiniones" (`REVIEWS_LABEL`) stays as is: his decision.** JSON-LD keeps the store's 4,9 / 127.
- Delivery is "2 a 3 semanas" everywhere: FAQ + schema, product pages, checkout, como-funciona, envíos, emails, confirmation.
- All 7 testimonials are shown, including "Familia Vargas" (verbatim).
- The "En óptica $80+ / $110+" comparisons stay as they are.

## Decisions made by Sebastian (later on 2026-12-10, via the COO)
- Price comparisons ("En óptica $80+ / $110+", "$110 y $250 o más", "Usted ahorra $65") stay as they are. Closed.
- The "Familia Vargas" quote stays unedited (their real experience), even though it says "en menos de dos semanas". Closed.
- `ORDER_EMAIL_TO` = "sebastian@lentespuravida.com,jarceq@lentespuravida.com" (set in `wrangler.jsonc`). The email code
  splits on commas and trims each address; unit test covers it.
- Go-live runbook prepared: `GO_LIVE_RUNBOOK.md`. Nothing in it is run without his explicit yes.

## Open decisions and flags for Sebastian
1. **Go-live yes/no.** The COO is asking him. Steps, timing and rollback: `GO_LIVE_RUNBOOK.md`.
2. **Dad's admin access (resolved Dec 10):** `ADMIN_EMAILS` = sebastian@arquillasolutions.com,jarceq@lentespuravida.com.
3. **Photo rights** (EyeBuyDirect photos) are parked with ads. Privacy page is still a draft.
4. **Satisfaction guarantee:** left out (only "Garantía de fábrica" is backed). Add one only if he defines it.
5. **"Los más vendidos" / "Ofertas de hoy"** titles were in his brief; the first is supplier popularity, the second has no
   time-limited deal behind it (only the óptica comparison). Rename if he prefers ("Favoritos", "Mejores precios").
6. **Stock people photos** (Pexels, table above) stand in until he has his own model photos; one list in `merch.ts`.

## Screenshots (retail redesign, final set 2026-12-10)
`/workspace/out/lentes-nextjs/shots/` (copied to `/workspace/lentes-artifacts/nextjs-shots/`), from `npm run shots`
(full page at 390 2x and 1440, plus `home-390-fold.png` / `home-1440-fold.png` first screens): home, catalog, product
(/lentes/versus), cart (2 pairs), checkout (filled), confirmation (after a real LOCAL order). No page errors, no
horizontal overflow.

- **2026-12-10 decision:** home rows renamed to "Favoritos" and "Mejores precios" (replacing "Los más vendidos" / "Ofertas de hoy", which had nothing backing them). Satisfaction guarantee stays out; only "Garantía de fábrica" shows.

## SEO/AEO pass (branch `seo`, 2026-12-10)
Plan, keyword map, competitors, risks, off-site checklist and decisions: `SEO_PLAN.md`. Local only; nothing pushed or deployed.
- **New pages (16, all static, all in the sitemap):** `/lentes/ninos` (real page, the 302 in next.config is gone; a
  buying guide with no fake frames and a "vienen pronto" notice), `/guias` + 5 guides, 6 lens-option pages under
  `/lentes-y-tratamientos/`, 3 shape landings `/lentes/forma/{rectangulares,cuadrados,redondos}`.
- **One content module:** `src/data/guides.ts` (GUIDES, SHAPES, CATEGORY_COPY, PAGE_LABELS, SEO_PAGES). Rendered by
  `src/components/GuidePage.tsx`, `ShapePage.tsx`, `GuideBlocks.tsx` (`[texto](/ruta)` links via `Rich.tsx`). Route files
  are 6-line wrappers with a static `metadata` (same vinext reason as the generated frame routes). Styles in
  `src/styles/seo.css` (components layer, imported once in the layout; also gives the footer a 6th column).
- **Changed in place:** category copy + FAQ under the grids (CatalogPage) and a Niños chip; `/lentes-y-tratamientos`
  links every option to its page; `/envios-y-garantia` "Envío a todo Costa Rica" + shipping FAQ; footer "Guías" column
  and "Lentes para niños"; home SEO text links; category titles ("Lentes graduados para ... en Costa Rica"); frame titles
  "Lentes Bandon: rectangulares de plástico"; frame alt text "Lentes Bandon rectangulares de plástico, color negro, vista
  frontal" (cards, gallery, zoom).
- **Schema:** Organization gets a WhatsApp `contactPoint` (es); no `sameAs` (no verified profiles). Product gets
  `priceValidUntil` (end of next year, at build). New: FAQPage on 4 catalog pages, 3 shape pages, envíos and every content
  page; Article on content pages; HowTo on the receta and DP guides; CollectionPage + ItemList on shape pages and `/guias`.
  No new aggregateRating anywhere (tested).
- **hreflang:** `alternatesFor(path)` in `src/lib/seo.ts` gives canonical + es-CR + x-default on every indexable page.
  React writes the attribute as `hrefLang`; HTML attributes are case-insensitive, so crawlers read `hreflang`.
- **`/llms.txt`** in `public/`. Sitemap: 54 URLs (38 live + 16 new) with lastmod (content date for the new pages, build date for the rest).
- **Tests:** `tests/seo.test.ts` (in `npm test`: copy-rule scan over app/, src/, llms.txt; route file per content page;
  ninos not a redirect; llms.txt basics). `npm run test:seo` (`tests/seo.check.mjs`, needs a server): every sitemap URL
  200, canonical, hreflang, og:locale, title/description length, every JSON-LD block parses and has its required
  fields, FAQ questions visible on the page, answer paragraph 40 to 60 words, every internal link 200, robots, llms.txt.
  `tests/urls.check.mjs` now also covers the 16 new URLs.
- **Results (production build, local runtime on port 8797):** build pass (56 static routes), typecheck pass, `npm test`
  70/70, `test:seo` pass (54 URLs, 55 internal links), `test:urls` pass. Lighthouse mobile: /lentes/mujer 93/100/100/100,
  /lentes/ninos 96/100/100/100, /guias/distancia-pupilar 96/100/100/100 (perf/a11y/bp/seo). Full output:
  `tests/seo-last-run.txt`. Phone screenshots (390): `/workspace/out/lentes-seo/shots/`.
- Found on the way: the old local server kept port 8797 after a rebuild and the new one exited silently, so checks hit
  stale pages. Check the start time of whatever holds the port before trusting a re-run.

## 2026-12-18: consumer-first redesign (branch redesign/warby-consumer-first)
- Tokens: Newsreader 400/500 self-hosted (metric-matched fallback) for h1, h2, model names, FAQ and product accordions; Figtree for UI. Slate #5C6170, hairline #E6E2DA, green hover #054F30. Section spacing clamp(56px, 5vw, 96px). New styles live in src/styles/redesign.css (loaded after globals.css and seo.css).
- Header: cream promo bar, white 72px header, "Lentes" and "Lentes de sol" 4-column mega menus (src/lib/menu.ts), "Cómo funciona", "Preguntas". Phone drawer with accordions.
- Catalog: sidebar with heading + accordion filters (categoría, forma, color, material, precio, tipo de lente), "Ocultar filtros" toggle, sort pill, phone filter drawer. ?lente= never hides models, it shows a dismissible note. ?destacados=1 shows favorites. /catalogo = /lentes (canonical /lentes). SEO essay + category FAQ removed from catalog pages (CATEGORY_COPY still in guides.ts, unused).
- ProductCard: cream photo box, serif name + price, swatches that preview the color and add ?color= to the links, outline "Escoger lentes".
- Product page: vertical thumbnails, buy box with store rating, price + "se cotizan aparte" line, 28px swatches, green pill CTA, "Qué incluye" card; accordions; Modelos similares; reviews with rating bars.
- OPEN: RATING_BREAKDOWN in src/lib/site.ts (92/6/1/1/0 %) is a placeholder, needs the real split before go-live.
- OPEN: home no longer shows the hombre-barba and senor-sonrie banner photos (carousel removed per the brief). mujer-rizos (hero), mujer-lentes and joven-sonrie (promo tiles) still show. Needs Sebastian's call vs the Dec 15 "keep the people photos" rule.

## 2026-12-18 (V3): white + green only, coating checkboxes
- Sebastian dropped the blue ("Just make it white and green"). #163A5F / #0F2B47 and the --color-navy / --navy tokens are gone (site, email, admin board). Footer and .band are logo green #06633C with white text and the white logo; footer stars stay light gold #E8C97A, footer trust icons are white. Headings and body #1D1D1F (--color-ink), muted #5B6472, surfaces #F5F5F7, hairlines #E5E7EB, button outlines #D2D2D7, strong lines #86868B. Shadows and scrims use rgb(29 29 31) instead of slate. Secondary buttons are a green outline, tertiary links charcoal with green hover, in-text links green. Selected swatches and thumbnails get a green ring. tests/seo.test.ts blocks the navy, its tokens and the slate grays (#1F2937, #CBD5E1, #94A3B8, rgb(15 23 42)).
- Lens panel Grosor step: three optional checkboxes, antirreflejo, anti-rayones (id antirayones) and protección UV (id uv), in EXTRAS and COATINGS (src/lib/store.ts). They ride in the pair's extras like antirreflejo did, show as a "Tratamientos" row in Resumen, and in cart, checkout, emails and board through lensSummary / meta labels. No price. Sin receta: not offered (that flow skips the Grosor step, same as antirreflejo before) and dropped from the pair if the customer switches to sin receta. Server accepts them with any color/thickness; old orders and carts without them are unchanged.

## 2026-12-18 (V4): 1:1 viewport polish (not committed)
- Promo bar: solid green, white text, 38px, one centered line at every width. Phones (<640px) show short labels "Envío gratis en $300+ · $10 menos en su examen" at 14px (318px of 336px at 360 wide); desktop shows the full text.
- Hero trust row: one line with dot dividers from 600px; on phones a white 3-column strip (1fr auto 1fr, hairline dividers, icon over a one-line label, "Envío nacional" as the short label).
- Home "Modelos favoritos": `homeFavorites(6)` in src/lib/catalog.ts = the $45 favorites only (November, Versus, Milo, Sutherlin, Delaware, Danny); test in tests/seo.test.ts. Subtitle "Nuestros modelos más buscados. Precio sin graduación." "Ver todos los modelos" sits in the row header on desktop and as a centered outline pill under the grid below 900px.
- Cards: one row of swatches, max 4 plus a muted "+N" link to the product page. Swatch hit areas: 44px touch, 34px wide on phones, 32px on desktop pointers.
- Audit fixes: text-wrap pretty on body copy and balance on section leads (no orphan words), savings table with short headers and fixed columns on phones, footer contact full width below 900px with pay badges side by side, product fold top hairline aligned, catalog bar fits 390, lens panel header puts color and price on separate lines, hover styles on lens options and filter links only on real pointers (no sticky hover after a tap).
- Audit script: /tmp/audit-v4.mjs (shots in /tmp/v4-audit/, port 8811).
