# Lentes Pura Vida on Next.js (vinext, Cloudflare Workers): build notes

Model: claude-opus-5-5 (Claude Code 2.1.296, `--model claude-opus-5-5 --effort high`; confirmed in the session init and a test call).
Branch `nextjs`, folder `nextjs/`. Phase 1 and Phase 2 done 2026-12-10. Local only: nothing is deployed, pushed or written to
the real D1, and no real email is sent. The Astro site in the parent folder is untouched except one additive migration
(`../migrations/0003_order_email.sql`), which it ignores.

## What exists
- **Every page of the store** (Spanish, usted, copy rules applied):
  - `/`: savings hero, trust strip, categories, favorites, how it works, lens options, price comparison, $10 exam promo,
    the 7 testimonials, FAQ, and the closing band.
  - `/lentes` plus `/lentes/mujer`, `/lentes/hombre`, `/lentes/unisex`: category chips, filters (shape, material, color family)
    with counts, sort, URL state (`?forma=&material=&color=&orden=`). Desktop has a side column, phone a bottom sheet.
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
| Run the built Worker | `npm run start` then http://localhost:8787 (`--persist-to .wrangler/state`: same local D1 as dev) |
| Catalog + photos + route files | `npm run catalog` (about 90 s) |
| Unit tests | `npm test` |
| Typecheck | `npm run typecheck` |
| URL / SEO / admin-refusal check | server running, then `BASE=http://localhost:8787 npm run test:urls` |
| E2E orders | server running with its log in a file, then `BASE=http://localhost:8787 START_LOG=<log> npm run test:e2e` |
| Screenshots | server running, then `BASE=http://localhost:8787 npm run shots` |

- No deploy script on purpose.
- Stop servers by the PID or process group you started (`setsid ... & echo $!`, then `kill -- -PGID`) or by port.
  Never a broad `ps | grep | kill`: it can match and kill the Claude Code process.
- After a rebuild, clear `.wrangler/state/v3/cache` while the server is stopped, or the local runtime can serve the old
  prerendered pages.

## Results (2026-12-10, production build on the local Cloudflare runtime)

| Check | Result |
|---|---|
| `npm run build` | pass (41 routes prerendered) |
| `npm run typecheck` | pass |
| `npm test` | 65/65 pass: access 18, validate, guards, capi, tracking, admin-assets, email (Resend with a mocked fetch: payload, headers, both recipients, no-email case, missing key, error status and a throwing fetch) |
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
| / | 91 | 100 | 100 | 100 | 3.4 s | 80 ms | 0 |
| /lentes | 91 | 100 | 100 | 100 | 3.3 s | 120 ms | 0 |
| /lentes/versus | 93 | 100 | 100 | 100 | 3.2 s | 20 ms | 0 |

Client JavaScript is about 195 KB gzip across all routes (React 19 + the vinext router are most of it). Motion is gone.
LCP (about 3.3 s on the simulated slow 4G) is the main thing left to gain from; the hero/gallery image is already
eager with fetchpriority high.

## vinext findings (Phase 1 table still holds; new in Phase 2)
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

## Design direction
Light, warm and editorial: white and cream pages, navy ink and navy buttons, the logo green as the one accent, gold only
for stars. Fraunces Soft headings, Figtree text, self-hosted. The frames are the hero, on warm panels. It should feel like
a bargain through pride in the price, not shouting. Phone first at 390px, two columns from 900 to 1024px.

## Decisions made by Sebastian (2026-12-10)
- "2do par 20% menos" dropped: nothing customer-facing, `offer.ts` dormant.
- **"Más de 1.000 opiniones" (`REVIEWS_LABEL`) stays as is: his decision.** JSON-LD keeps the store's 4,9 / 127.
- Delivery is "2 a 3 semanas" everywhere: FAQ + schema, product pages, checkout, como-funciona, envíos, emails, confirmation.
- All 7 testimonials are shown, including "Familia Vargas" (verbatim).
- The "En óptica $80+ / $110+" comparisons stay as they are.

## Open decisions and flags for Sebastian
1. **Source for the comparisons:** "En óptica $80+ / $110+" (cards and product pages) and "$110 y $250 o más"
   (sobre-nosotros) have no source in the repo. Kept as decided; a source would protect them.
2. **Hosting cutover**, Pages to Worker. The new Worker needs:
   - the same D1 (run migration 0003 remotely)
   - secrets TURNSTILE_SECRET, RATE_SALT, META_CAPI_TOKEN and RESEND_API_KEY
   - Access covering /admin and /api/admin on the Worker hostname
   - the domain moved from Pages to the Worker
3. **Resend:** create the account, verify lentespuravida.com, set `ORDER_EMAIL_TO` (his/dad's address) and the key.
4. **Familia Vargas** says "en menos de dos semanas" while the site now says "2 a 3 semanas". The quote is verbatim, as decided.
5. **Photos** are all EyeBuyDirect's: rights to confirm, or own photos before ads.
6. **Privacy page** is still a draft for his read (now mentions Resend).

## Screenshots (Phase 2, one pass plus one retake after visible fixes)
`/workspace/out/lentes-nextjs/shots/` (copied to `/workspace/lentes-artifacts/nextjs-shots/`), full page at 390 (2x) and 1440:
home, catalog, product (/lentes/versus), cart (2 pairs), checkout (filled), confirmation (after a real local order).
Files: `<page>-390.png`, `<page>-1440.png`. Fixed after the first look:
- the duplicate order list on the phone checkout
- product breadcrumb (Unisex) and section spacing
- the sticky bar state
- "28 modelos" wrapping
- the 7th review alone on its row
