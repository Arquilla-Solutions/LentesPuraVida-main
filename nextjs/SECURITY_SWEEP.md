# Security sweep: Lentes Pura Vida on Next.js (vinext, Cloudflare Worker)

Date: 2026-12-10. Branch `nextjs` (from head d4a100f), folder `nextjs/`. Local only: no deploy, no push, no
Cloudflare commands, local D1 only, no secret values printed.

**Result: no HIGH findings. 2 MEDIUM, both fixed. 2 LOW fixed, 7 LOW accepted with reasons.**

## Findings

### MEDIUM 1: no security headers on pages or static files (fixed)
- **What:** HTML pages (prerendered and dynamic), 404s, redirects and static files had no CSP, HSTS,
  X-Frame-Options / frame-ancestors, Referrer-Policy, Permissions-Policy or nosniff. Only `/api/*` and `/admin`
  answers had them. So the checkout could be framed (clickjacking), and nothing pinned HTTPS.
- **Where:** whole site. Root cause found on the way: vinext 1.4.8 drops `next.config.ts` `headers()` on prerendered
  pages (it marks them "config headers already applied" after copying only the cache headers), so headers there
  would not have worked.
- **Fix:**
  - `worker.ts` (new Worker entry, `wrangler.jsonc` `main`): calls vinext's own handler, then
    `withSecurityHeaders()` from `src/lib/security-headers.ts` stamps every Worker answer.
  - Always set: `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Content-Type-Options: nosniff`,
    `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`.
  - Set only when the answer has none of its own: the page CSP, `X-Frame-Options: DENY`,
    `Referrer-Policy: strict-origin-when-cross-origin`. `/api/*` and `/admin` keep their stricter
    `default-src 'none'` CSP and `no-referrer` (and the board keeps its own board CSP).
  - Page CSP: `default-src 'self'; script-src 'self' 'unsafe-inline' https://connect.facebook.net https://challenges.cloudflare.com;
    style-src 'self' 'unsafe-inline'; img-src 'self' data: https://www.facebook.com; font-src 'self';
    connect-src 'self' https://www.facebook.com https://connect.facebook.net https://challenges.cloudflare.com;
    frame-src https://challenges.cloudflare.com; manifest-src 'self'; worker-src 'none'; object-src 'none';
    base-uri 'none'; form-action 'self'; frame-ancestors 'none'`.
  - `public/_headers` `/*` rule for files the asset store serves without the Worker (frames, fonts, `_next/static`):
    HSTS, nosniff, X-Frame-Options, Referrer-Policy.
- **Tests:** `tests/security-headers.test.ts` (page headers, API keeps its CSP, redirects and immutable responses,
  CSP host allowlist). `npm run test:security` (`tests/security.check.mjs`, new): headers on 13 Worker URLs (prerendered
  page, dynamic page, 404, 302, robots, sitemap, API, admin, a path trick) and 2 asset-store files; then a real
  browser (phone size) on home, catalog, product, cart and checkout with the REAL Pixel script and Turnstile:
  0 CSP violations, 0 page errors, hydration works (Agregar al carrito opens the drawer), fbevents.js runs, Turnstile
  returns a token (its iframe is allowed). Beacons to www.facebook.com are aborted in that test, so no event reaches Meta.

### MEDIUM 2: order colors were free text (fixed)
- **What:** `/api/order` checked the frame slug against the catalog but the color only against a character regex.
  Anyone passing Turnstile could store any 40-character text (for example "visite estafa.com") as the color. It shows
  on the board and goes into the internal email and the customer email sent from `pedidos@lentespuravida.com` to an
  address the sender chooses.
- **Where:** `src/lib/server/validate.ts` (`item()`), `src/data/price-list.generated.ts`.
- **Fix:** the server price list now carries each frame's colors (`scripts/build-catalog.mjs` `priceListSource()`:
  the colors in `../src/data/products.ts` plus the ones the store shows, so no real order is refused). An item whose
  color is not one of its frame's colors gets `400 {ok:false, error:"items[n].color unknown"}`. The order contract is
  otherwise unchanged. With this, the only free text in a customer email is the first name (letters only).
- **Tests:** `tests/validate.test.ts`: "color must be one of the frame's colors" (wrong frame color, spam text,
  wrong case) and "every color the store shows is accepted for its frame" (all 28 frames, every shown color).
  E2E orders (Versus verde mate, Bandon, November, Drums) still save with 201.

### LOW 1: outbound fetches without a timeout (fixed)
- **What:** Turnstile `siteverify` and the Access certs fetch had no timeout (CAPI 4 s and Resend 5 s already did).
  A hung upstream would hold the checkout or an admin request open.
- **Where:** `src/lib/server/guards.ts`, `src/lib/server/access.ts`.
- **Fix:** `AbortSignal.timeout(5000)` on both. Both already fail closed (no token check = 403, no key = denied).
- **Test:** `tests/guards.test.ts` "siteverify that hangs fails closed after the timeout".

### LOW 2: confirmation link read from localStorage unchecked (fixed)
- **What:** `/pedido-recibido` used the saved `waUrl` from localStorage as the button link. Only the visitor can write
  their own localStorage (self-XSS at most, and React 19 already blocks `javascript:` links), but there is no reason
  to trust it.
- **Where:** `src/components/checkout/Confirmation.tsx`.
- **Fix:** the saved link is used only if it starts with `https://wa.me/50670030553?`; otherwise the general WhatsApp
  link. No visual change.
- **Test:** E2E checks the confirmation WhatsApp button carries the full order message (passes).

### LOW 3: CSP keeps 'unsafe-inline' for scripts and styles (accepted, decision)
- **Why:** vinext writes the RSC payload as inline `<script>` tags into the prerendered HTML (5 on home). A nonce must
  be new on every response, which a static prerendered page cannot have. Hashes differ per page and per build, so the
  Worker would have to buffer and rewrite every HTML answer (losing streaming and hurting LCP) or the site would have
  to stop prerendering. Styles: React `style` attributes need it.
- **What still protects:** no customer text is ever rendered as HTML (React escaping everywhere; the only
  `dangerouslySetInnerHTML` is JSON-LD built from our own data with `<` escaped); every stored text refuses `<`, `>`
  and control characters; scripts only from self + 2 named hosts; `object-src 'none'`, `base-uri 'none'`,
  `frame-ancestors 'none'`, `form-action 'self'`, no `unsafe-eval`.
- **Revisit:** if vinext adds build-time CSP hashes for prerendered pages.

### LOW 4: npm audit, 5 moderate (accepted)
- **What:** `npm audit --omit=dev` and full `npm audit` both report one root advisory, GHSA-px8p-9vwx-vf98:
  `fflate` 0.7.3 `unzipSync` can loop on a malformed ZIP64 file. Path: `vinext` -> `@vercel/og` -> `satori` -> `fflate`.
  The 5 entries are that one advisory up the chain.
- **Why accepted:** the site never uses `next/og` / `ImageResponse`; `fflate`, `satori` and `unzipSync` are not in
  `dist/server` or `dist/client` (grep), and nothing unzips user input. The only offered fix is
  `npm audit fix --force`, which downgrades vinext to 0.2.1 (breaking). Re-check when vinext updates `@vercel/og`.

### LOW 5: refused non-UTF-8 body answers "too large" (accepted)
- `readCapped()` returns the same null for too big and for invalid UTF-8, so the answer is `400 {error:"too large"}`.
  Status and contract are right, only the label is loose. Left as is to keep the contract identical.

### LOW 6: a repeated ref silently drops the second order (accepted)
- Same ref twice answers `200 {ok, ref}` without saving again (double tap / retry). Refs are 5 random characters from 31
  (about 28.6 million), made in the browser. A random clash between two real customers is very unlikely; an attacker
  cannot see live refs and must pass Turnstile; the answer holds only the ref, so nothing leaks.

### LOW 7: browser-side prices can be edited by the visitor (accepted)
- The cart, drawer and the WhatsApp prefill use prices from localStorage. A visitor who edits them changes only what
  they see and what they send in their own WhatsApp message. The server ignores `frame_price` / `frame_subtotal` and
  recomputes from the price list for D1, the board, the emails and the CAPI value (tested). Staff should quote from the
  board, never from a price typed in a chat message.

### LOW 8: anyone who passes Turnstile can make the store email any address (accepted)
- The optional customer email goes to the address typed at checkout. Limits: Turnstile, 8 orders per IP per 10 min,
  300 per hour site-wide, Resend's own limits; the text is fixed copy plus catalog data and a letters-only first name
  (after MEDIUM 2). Add a per-address limit later if abuse shows up.

### LOW 9: the build copies .dev.vars into dist/server (accepted)
- The Cloudflare Vite plugin copies `.dev.vars` to `dist/server/.dev.vars` for `wrangler dev`. Locally it holds only the
  Turnstile TEST secret, a dummy salt and an empty Resend key. `dist/` is gitignored and `wrangler deploy` never uploads
  `.dev.vars`. Rule stays: never put a real secret in `.dev.vars` on the box.

## Checked and fine (no change)
- **Secrets in git:** `git log -p --all` searched for `re_`, `EAA`, `sk_`, `0x4AAAAAAA...` secrets, `Bearer` tokens,
  AWS / GitHub keys, private keys and `TURNSTILE_SECRET|RATE_SALT|META_CAPI_TOKEN|RESEND_API_KEY|access_token|password`
  assignments: only test placeholders (`re_test_key`, the public Turnstile TEST secret, fake tokens in tests). The only
  env-like file ever committed is `.dev.vars.example` (test values). `.dev.vars`, `.dev.vars.*`, `.env*`, `dist/`,
  `.wrangler/` are gitignored (`git check-ignore` confirmed).
- **Client bundle:** after `npm run build`, `dist/client` has no `TURNSTILE_SECRET`, `RATE_SALT`, `META_CAPI_TOKEN`,
  `RESEND`, `Bearer`, `api.resend.com`, `graph.facebook.com`, `access_token`, `DEV_BYPASS`, `ACCESS_AUD`, `ADMIN_EMAILS`.
  Public by design: Turnstile site key, Pixel id.
- **/api/order:** unknown fields refused at every level (no mass assignment, `__proto__` refused); types, lengths,
  enums (lens, extras, payment, province/canton, receta values); 1 to 10 lines, qty 1 to 5, at most 20 pairs; slug and
  (now) color must exist; prices, frame name and subtotal from the server; status forced to `no_pagado`. Order of checks:
  same-origin (`Origin` must equal the site and `Sec-Fetch-Site` same-origin when sent), `application/json`, 16 KB cap
  (Content-Length and counted on the stream: a 40 KB chunked body with no Content-Length gets 400), per-IP limit
  (salted hash), Turnstile, site-wide cap, ref dedupe, batch insert.
- **Turnstile:** server side with the secret; action must be `checkout` and hostname the request host; Cloudflare test
  secrets never pass off localhost; any error, non-200 or timeout = refused.
- **Admin:** Access JWT checked in code: RS256 only (alg pinned, none/HS256 refused), signature against the team certs
  (`/cdn-cgi/access/certs`, kid lookup, refetch at most every 30 s), `iss`, `aud`, `exp`, `nbf`/`iat` (30 s leeway), email
  on `ADMIN_EMAILS`; deny by default when any setting is missing; DEV_BYPASS needs the exact value AND no Access settings
  AND a localhost host, so it cannot switch on in production. Checked in `proxy.ts` and again in every admin route.
  Writes: GET/PATCH only, PATCH must be same-origin JSON (CSRF), body capped, fields whitelisted and validated.
- **Path tricks (built Worker):** `/admin`, `/admin/board.js`, `/%61dmin`, `/%2561dmin`, `/ADMIN`, `/Admin/board.js`,
  `/admin%2f`, `/admin%2fboard.js`, `/admin/./board.js`, `/./admin`, `/x/../admin`, `/frames/%2e%2e/admin`,
  `/api/admin/orders`, `/api/%61dmin/orders`, `/API/ADMIN/orders`, `/api%2fadmin/orders`, `/api/admin%2forders`,
  `/api/admin/orders.`, `/api/admin/orders/1%2f`, junk JWT header or cookie, PATCH/DELETE without Access: all 403.
  `//admin`, `/api//admin/orders`, `/admin/`, `/admin/.` answer 308 to the clean path (then 403). `/admin.`, `/admin..`,
  `/admin%00`, `/admin;x`, `/admin%20`, `/frames/..%2fadmin`, `/%2fapi/admin/orders` answer 404. Never the board.
- **D1:** every query uses `bind()`. The only built SQL is the admin PATCH `SET` list, whose column names come from the
  validator's fixed list. The admin list has no user filters or sorting.
- **Secrets and logs:** CAPI token and Resend key are read only in server code; logs carry only the order ref, a kind and
  a status code (no names, phones, emails, receta, tokens or bodies). CAPI sends no PII (IP, user agent, `_fbp`/`_fbc`
  only).
- **Error answers (built Worker):** GET 405 JSON, PUT/DELETE 405 empty, no/evil/cross-site origin 403, text/plain or form
  415, malformed JSON 400 "bad json", array 400, 20 KB 400, 40 KB chunked 400, bad slug 400, admin without Access 403
  "Acceso denegado.", unknown page the real 404 page. No stack traces or internal messages.
- **Other:** no open redirect (no redirect target is ever read from the URL); quote links and the confirmation link
  always point to `wa.me/50670030553`; the admin board writes only with `textContent`; `X-Robots-Tag: noindex` and
  `no-store` on `/admin` and `/api`, robots.txt disallows `/admin` and `/api/`.

## Decisions for Sebastian
1. **HSTS preload: not set.** `max-age=31536000; includeSubDomains` is on. Preload (hstspreload.org) bakes HTTPS-only
   into browsers for the domain and every subdomain and takes months to undo. Today's subdomains (`www`, mail records
   for Zoho and Resend) are fine with includeSubDomains. Add `; preload` and submit only if he wants it.
2. **CSP 'unsafe-inline' for scripts:** accepted (LOW 3) because of vinext's prerendered inline RSC scripts.

## Results (2026-12-10, production build on the local Cloudflare runtime, port 8787)

| Check | Result |
|---|---|
| `npm run build` | pass (41 routes prerendered) |
| `npm run typecheck` | pass |
| `npm test` | 77/77 pass (was 66; new: 4 headers, 3 body cap / UTF-8, 1 same-origin, 2 color, 1 Turnstile timeout) |
| `npm run test:urls` | pass |
| `npm run test:security` (new) | pass: headers on 15 URLs, 0 CSP violations on 5 pages with the real Pixel script and Turnstile |
| `npm run test:e2e` | pass (local D1, orders LPV-4YHZE and LPV-FMNCN, `tests/e2e/last-run.txt`) |
| `npm run dev` | still starts with the new Worker entry; headers present |
| Lighthouse mobile, home | performance 99 and 100 (two runs), accessibility 100, best practices 100, SEO 100; LCP 1.4 s, TBT 80 to 150 ms, CLS 0 |

Lighthouse here was 13.8.0 (the earlier 94 in BUILD_NOTES was 12.8.2, which scores LCP more harshly), run with
`--form-factor=mobile` and connect.facebook.net blocked, same as before.

## Files changed
`worker.ts` (new), `wrangler.jsonc` (`main`), `src/lib/security-headers.ts` (new), `public/_headers`, `next.config.ts`
(comment only), `src/lib/server/validate.ts`, `src/lib/server/guards.ts`, `src/lib/server/access.ts`,
`scripts/build-catalog.mjs`, `src/data/price-list.generated.ts` (regenerated: colors added), `src/components/checkout/Confirmation.tsx`,
`tests/security-headers.test.ts` (new), `tests/security.check.mjs` (new), `tests/validate.test.ts`, `tests/guards.test.ts`,
`package.json` (`test:security`), `BUILD_NOTES.md`, `GO_LIVE_RUNBOOK.md`.
