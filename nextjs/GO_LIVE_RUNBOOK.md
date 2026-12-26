# GO-LIVE RUNBOOK: lentespuravida.com, Astro on Pages -> Next.js on a Worker

> **DO NOT RUN WITHOUT SEBASTIAN'S EXPLICIT YES.**
> Nothing below has been run. This file only lists steps. Every command that changes Cloudflare is marked
> **[CHANGES CLOUDFLARE]**. Read-only checks are marked **[read only]**.

Prepared 2026-12-10 (branch `nextjs`, folder `nextjs/`). Read-only facts checked that day through the Cloudflare
connector (no changes made).

## Facts checked (read only, 2026-12-10)

| Item | What is true today |
|---|---|
| Account | `a3f0e749a17a6c76456d96070552f767` |
| Zone | `lentespuravida.com`, id `49c6101ccef5a32242df24095240f47c`, active |
| Live today | Pages project `lentespuravida` (`lentespuravida.pages.dev`). Production deployment **`620d0e9f-9061-4145-8598-f2532611dc93`** (https://620d0e9f.lentespuravida.pages.dev), branch `main`, commit `2754e80` (2026-11-25 11:26 PM ET). **This is the rollback target.** |
| Pages git link | The Pages project is git-connected to the OLD repo `Arquilla-Solutions/LentesPuraVida` (production branch `main`, auto production deploys ON). The rebuild lives in `Arquilla-Solutions/LentesPuraVida-main`, so pushes to `nextjs` do not build Pages. |
| Pages custom domains | `lentespuravida.com` and `www.lentespuravida.com`, both active |
| DNS (web) | CNAME `lentespuravida.com` -> `lentespuravida.pages.dev` (proxied); CNAME `www.lentespuravida.com` -> `lentespuravida.pages.dev` (proxied) |
| DNS (mail, do not touch) | Zoho MX (apex), Zoho SPF and verification TXT, Zoho DKIM `zmail._domainkey`. Resend: `resend._domainkey` TXT, `send.lentespuravida.com` MX + SPF (amazonses), `rsend` CNAME. DMARC `_dmarc` p=none. |
| D1 | `lentes_orders`, id `020170d5-21f5-4396-bedd-531c2c838035`. Applied migrations: `0001_orders.sql`, `0002_item_rx_override.sql`. `0003_order_email.sql` NOT applied. `orders` has 0 rows, `order_items` 0 rows. `PRAGMA foreign_keys` = 1. |
| Workers | No Worker named `lentespuravida-next` exists. Account workers.dev subdomain: `arquilla-solutions-llc`. |
| Access | App **"Pedidos"** (AUD `e54d5df3...7e217`, same as `ACCESS_AUD` in `wrangler.jsonc`) covers `/admin` and `/api/admin` on `lentespuravida.com`, `www.lentespuravida.com` and `lentespuravida.pages.dev`. A second app, "lentespuravida previews", covers `*.lentespuravida.pages.dev`. |
| Box login | `wrangler whoami` on the box: not authenticated. Someone logged in to the account must run the commands (or `wrangler login` first). |

## Reference: bindings, vars, secrets of the new Worker

- D1 binding `DB` -> `lentes_orders` (already in `wrangler.jsonc`, `migrations_dir: "../migrations"`).
- Static assets binding `ASSETS` (built client files in `dist/client`).
- Plain vars (in `wrangler.jsonc`, deployed with the Worker):

| Var | Value |
|---|---|
| `ACCESS_TEAM_DOMAIN` | `arquillasolutions.cloudflareaccess.com` |
| `ACCESS_AUD` | `e54d5df3e726ebbf0d62912cf7a6f75c10877318ac8651940016ae0b0fb7e217` |
| `ADMIN_EMAILS` | `sebastian@arquillasolutions.com,jarceq@lentespuravida.com` (approved Dec 10) |
| `TURNSTILE_SITE_KEY` | `0x4AAAAAAGToILnqb02P0HY0` (public) |
| `ORDER_EMAIL_FROM` | `Lentes Pura Vida <pedidos@lentespuravida.com>` |
| `ORDER_EMAIL_TO` | `sebastian@lentespuravida.com,jarceq@lentespuravida.com` |
| `RATE_LIMIT_ORDERS` | not set, code default 8 per IP per 10 min |

- Secrets (set with `wrangler secret put`, never in a file in git): `TURNSTILE_SECRET`, `RATE_SALT`, `META_CAPI_TOKEN`, `RESEND_API_KEY`.
- Never set on the Worker: `DEV_BYPASS` (local dev only; it is ignored off localhost, but do not set it), `META_TEST_EVENT_CODE`.

All commands below run from the `nextjs/` folder of the `nextjs` branch:
```bash
cd /workspace/lentes-nextjs && git checkout nextjs && git pull && cd nextjs
```

---

## Step 0. Preflight (about 15 min, read only except the backup file on the box)

0.1 Green build from the exact commit to deploy:
```bash
npm ci
npm run build && npm run typecheck && npm test
BASE=http://localhost:8811 npm run test:urls   # after `npm run start` in another shell, optional
```
Verify: build passes, 77/77 tests pass. Write down `git rev-parse --short HEAD`.

0.2 Backup of the real D1 **[read only on Cloudflare, writes a file on the box]**:
```bash
mkdir -p /workspace/backups
npx wrangler d1 export lentes_orders --remote --output /workspace/backups/lentes_orders-before-nextjs-$(date +%Y%m%d-%H%M).sql
```
Verify: the file exists and is not empty (`ls -la /workspace/backups/`). Keep it off git.
Also note D1 Time Travel: D1 keeps a restore point history (last 30 days on paid plans, 7 on free), so
`npx wrangler d1 time-travel info lentes_orders` **[read only]** shows the current bookmark. Write it down.

0.3 Note the rollback target **[read only]**:
```bash
npx wrangler pages deployment list --project-name lentespuravida
```
Verify: the current production deployment is `620d0e9f-9061-4145-8598-f2532611dc93` (or write down the newer one if it changed).

0.4 Check migration 0003 is additive only:
```bash
cat ../migrations/0003_order_email.sql
npx wrangler d1 migrations list lentes_orders --remote
```
Verify: the file is one statement, `ALTER TABLE orders ADD COLUMN email TEXT NOT NULL DEFAULT '';` (no DROP, no rename,
no rewrite). The list shows only `0003_order_email.sql` pending.

0.5 Resend: confirm in the Resend dashboard that `lentespuravida.com` is **Verified** and that an API key with sending
access exists (do not print it). The DNS records for Resend are already in the zone (see table above).

---

## Step 1. Create the new Worker `lentespuravida-next` (about 5 min) **[CHANGES CLOUDFLARE: creates a new Worker only]**

It is bound to the same D1 through the `DB` binding already in `wrangler.jsonc`. Deploying a new Worker with no
routes and no custom domains does not touch the live site.
```bash
npm run build
npx wrangler deploy --config dist/server/wrangler.json --name lentespuravida-next
```
(Use the built config so the built Worker bundle and asset folder are used. Check that `dist/server/wrangler.json`
contains `"ORDER_EMAIL_TO": "sebastian@lentespuravida.com,jarceq@lentespuravida.com"`; if it is stale, rebuild.)

Verify **[read only]**:
```bash
npx wrangler deployments list --name lentespuravida-next
curl -s -o /dev/null -w "%{http_code}\n" https://lentespuravida-next.arquilla-solutions-llc.workers.dev/
curl -s https://lentespuravida.com/ -o /dev/null -w "live still pages: %{http_code}\n"
```
Home on workers.dev returns 200. The live domain still serves the Pages site.

Note: do NOT add `routes` or custom domains to `wrangler.jsonc` yet (Step 6).

---

## Step 2. Apply migration 0003 to the real D1 (about 3 min) **[CHANGES CLOUDFLARE: adds one column]**

Safe for the live Astro site: it adds a column with a default and never reads or writes it.
```bash
npx wrangler d1 migrations apply lentes_orders --remote
```
Verify **[read only]**:
```bash
npx wrangler d1 migrations list lentes_orders --remote        # nothing pending
npx wrangler d1 execute lentes_orders --remote --command "SELECT name, dflt_value FROM pragma_table_info('orders') WHERE name='email'"
```
Expect one row: `email`, default `''`. Place one page view on the live site to confirm it still loads.

---

## Step 3. Set the secrets on the new Worker (about 5 min) **[CHANGES CLOUDFLARE: Worker secrets]**

Each command asks for the value on stdin (paste it, never echo it, never put it in a file in git):
```bash
npx wrangler secret put TURNSTILE_SECRET  --name lentespuravida-next
npx wrangler secret put RATE_SALT         --name lentespuravida-next
npx wrangler secret put META_CAPI_TOKEN   --name lentespuravida-next
npx wrangler secret put RESEND_API_KEY    --name lentespuravida-next
```
Use the same values the Pages project already has for the first three (copy them from the dashboard or your password
manager; Pages secrets cannot be read back). `RESEND_API_KEY` is new.

Verify **[read only]**:
```bash
npx wrangler secret list --name lentespuravida-next     # names only, never values
```
Expect the 4 names. Setting a secret creates a new Worker version; check it is deployed (`wrangler deployments list`).

---

## Step 4. Turnstile hostname allow-list (about 3 min) **[CHANGES CLOUDFLARE: Turnstile widget]**

Dashboard: Turnstile > widget "Lentes checkout" (site key `0x4AAAAAAGToILnqb02P0HY0`) > Settings > Hostnames.
Add: `lentespuravida-next.arquilla-solutions-llc.workers.dev`. Keep `lentespuravida.com` and `www.lentespuravida.com`.

Why: the server accepts a Turnstile token only when `siteverify` says `hostname === <request host>` and
`action === "checkout"` (`src/lib/server/guards.ts`). If the workers.dev host is not allowed, the widget will not
render there and test orders fail with a Turnstile error.

Verify: open `https://lentespuravida-next.arquilla-solutions-llc.workers.dev/checkout`, the Turnstile box appears.

---

## Step 5. Cloudflare Access for /admin on the new host (about 5 min) **[CHANGES CLOUDFLARE: Access app]**

The code checks the Access JWT against one AUD (`ACCESS_AUD` = `e54d5df3...`). So **add destinations to the existing
"Pedidos" app**; do not create a new app (a new app gets a new AUD and the board would refuse every login).

Dashboard: Zero Trust > Access > Applications > **Pedidos** > edit > add public hostnames:
- `lentespuravida-next.arquilla-solutions-llc.workers.dev/admin`
- `lentespuravida-next.arquilla-solutions-llc.workers.dev/api/admin`

Keep all existing destinations (apex, www, pages.dev). Keep the same policy (Sebastian's email).

Verify **[read only]**:
```bash
W=https://lentespuravida-next.arquilla-solutions-llc.workers.dev
for p in /admin /admin/ /api/admin/orders /%61dmin /ADMIN /admin%2fx; do printf "%-22s " "$p"; curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" "$W$p"; done
```
Expect a 302 to `arquillasolutions.cloudflareaccess.com` from Access, or 403 from the code. Never a 200 board.
Then log in as Sebastian in a browser on `$W/admin`: the board loads.

---

## Step 6. Smoke tests on the workers.dev URL, before any domain move (about 20 min) **[writes one test order to the real D1, then deletes it]**

W = `https://lentespuravida-next.arquilla-solutions-llc.workers.dev`

6.1 Pages and URLs **[read only]**:
```bash
BASE=$W node tests/urls.check.mjs
```
Expect "all URL checks passed" (38 sitemap URLs + /carrito, /checkout, /pedido-recibido = 200; /lentes/ninos 302;
trailing slash 308; unknown 404). Canonicals and sitemap point to `https://lentespuravida.com` (by design).
Security headers and CSP **[read only; the browser aborts every Meta beacon and every /api/order call]**:
```bash
BASE=$W node tests/security.check.mjs
```
Expect "all security checks passed" (HSTS, CSP, X-Frame-Options on pages, API, admin and static files; no CSP
violations with the Pixel and Turnstile). See `SECURITY_SWEEP.md`.

6.2 One real test order through the browser on `$W/checkout`: 1 pair, name "PRUEBA BORRAR", your own email in the
optional email field, receta "la mando por WhatsApp". Note the order ID on the confirmation page (LPV-XXXXX).

6.3 Check it in D1 **[read only]**:
```bash
npx wrangler d1 execute lentes_orders --remote --command "SELECT id, ref, name, email, frame_subtotal FROM orders WHERE ref='LPV-XXXXX'"
npx wrangler d1 execute lentes_orders --remote --command "SELECT slug, color, lens, extras_json, qty, frame_price FROM order_items WHERE order_id=(SELECT id FROM orders WHERE ref='LPV-XXXXX')"
```
6.4 Pixel and CAPI:
```bash
npx wrangler tail lentespuravida-next --format pretty
```
Expect `capi order ok events_received=2 ref=LPV-XXXXX`. Meta Events Manager > Test events / Overview: one server and
one browser copy of both Lead and Purchase with the same event ID = LPV-XXXXX (deduplicated). The browser Pixel fires only after the 201.

6.5 Resend email: expect in the tail `order email sent ref=LPV-XXXXX kind=customer` and `kind=internal`. Check the inbox
you typed at checkout, and `sebastian@` and `jarceq@` lentespuravida.com for the internal copy "Pedido nuevo LPV-XXXXX".
If the log says `order email skipped ... no RESEND_API_KEY`, the secret is missing (Step 3). A failed email never
blocks the order.

6.6 WhatsApp: on the confirmation page press "Enviar el pedido por WhatsApp"; the prefilled message has the order ID,
frame, color, lens options, frame price and name. Do not send it, or send it to yourself.

6.7 Delete the test order **[CHANGES CLOUDFLARE: deletes rows in the real D1]**. Foreign keys are ON, and
`order_items` and `order_events` cascade from `orders`:
```bash
npx wrangler d1 execute lentes_orders --remote --command "SELECT id, ref, name FROM orders WHERE ref='LPV-XXXXX'"
npx wrangler d1 execute lentes_orders --remote --command "DELETE FROM orders WHERE ref='LPV-XXXXX' AND name='PRUEBA BORRAR'"
npx wrangler d1 execute lentes_orders --remote --command "SELECT (SELECT count(*) FROM orders) AS orders, (SELECT count(*) FROM order_items) AS items, (SELECT count(*) FROM order_events) AS events"
```
Expect the counts back to what they were before the test (0 / 0 / 0 on 2026-12-10, unless real orders arrived).

STOP HERE and get Sebastian's go for the domain move.

---

## Step 7. Domain move (about 10 min, expected downtime about 1 to 5 min) **[CHANGES CLOUDFLARE: domains and DNS]**

Do it at a quiet hour. A custom domain can belong to only one service, so the Pages custom domains must come off
before the Worker can take them. Between the two there is a short window where the site answers an error (usually
Cloudflare error 1014/522 or a Pages 404). Same-zone DNS changes are usually effective in seconds.

7.1 Lower nothing (records are proxied, TTL is automatic). Have the dashboard open on two tabs: Pages project
`lentespuravida` > Custom domains, and Workers & Pages > `lentespuravida-next` > Settings > Domains & Routes.

7.2 Remove from Pages **[CHANGES CLOUDFLARE]**: Pages > `lentespuravida` > Custom domains > remove
`www.lentespuravida.com`, then `lentespuravida.com`. Do not delete the Pages project or its deployments.
Check the DNS records: the two CNAMEs to `lentespuravida.pages.dev` should be removed by Cloudflare. If one is left,
delete only that CNAME (never the MX/TXT/DKIM mail records).

7.3 Add to the Worker **[CHANGES CLOUDFLARE]**, either in the dashboard (Worker > Settings > Domains & Routes > Add >
Custom domain) for `lentespuravida.com` and `www.lentespuravida.com`, or in `wrangler.jsonc` before one redeploy:
```jsonc
  "routes": [
    { "pattern": "lentespuravida.com", "custom_domain": true },
    { "pattern": "www.lentespuravida.com", "custom_domain": true }
  ],
```
```bash
npm run build && npx wrangler deploy --config dist/server/wrangler.json --name lentespuravida-next
```
Cloudflare creates the proxied DNS records for the Worker custom domains and issues the certificate.

Verify:
```bash
for h in lentespuravida.com www.lentespuravida.com; do curl -s -o /dev/null -w "$h %{http_code}\n" https://$h/; done
npx wrangler deployments list --name lentespuravida-next
```
Both 200. View source: the Next.js build (look for `/_next/static/`), not `/_astro/`.

---

## Step 8. Post-cutover checks (about 20 min)

```bash
BASE=https://lentespuravida.com node tests/urls.check.mjs
curl -s https://lentespuravida.com/sitemap.xml | grep -c "<loc>"      # 38
curl -s https://lentespuravida.com/robots.txt
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" https://www.lentespuravida.com/   # 200 (www serves the site, canonical to apex, as today)
```
- All 38 URLs 200, sitemap 38 URLs, robots same rules as before.
- Headers: `curl -sI https://lentespuravida.com/ | grep -iE "strict-transport|content-security|x-frame"` shows all three.
  HSTS is `max-age=31536000; includeSubDomains` without preload (preload is a separate decision, see SECURITY_SWEEP.md).
- Admin: `https://lentespuravida.com/admin` goes to the Access login, then the board loads and lists orders.
- One real test order on `https://lentespuravida.com/checkout` (name "PRUEBA BORRAR"): confirmation with order ID,
  WhatsApp prefill, `capi order ok` in `wrangler tail`, both emails arrive. Then delete it with the Step 6.7 SQL.
- Phone check: home, catalog, one product, cart, checkout at 390 px wide.
- Mail: send a normal email to a @lentespuravida.com address to confirm Zoho still receives (the domain move must not
  touch MX/TXT records; confirm they are unchanged in DNS).

---

## Step 9. Rollback (about 5 to 10 min, expected downtime about 1 to 5 min) **[CHANGES CLOUDFLARE]**

1. Worker `lentespuravida-next` > Settings > Domains & Routes: remove `lentespuravida.com` and `www.lentespuravida.com`.
   If the routes were added in `wrangler.jsonc`, remove them there and redeploy the Worker instead.
2. Pages project `lentespuravida` > Custom domains: add `lentespuravida.com` and `www.lentespuravida.com` again
   (Cloudflare recreates the proxied CNAMEs to `lentespuravida.pages.dev`).
3. Check the Pages production deployment is still `620d0e9f-9061-4145-8598-f2532611dc93`. If not, Pages > Deployments >
   that deployment > "Rollback to this deployment".
4. Verify: `curl -s https://lentespuravida.com/ | grep -c "/_astro/"` is above 0, admin login works, one test order on
   the old checkout saves.

The database needs no rollback: 0003 only adds `orders.email` with default `''`, and the Astro code never reads it.
Orders placed on the new site stay in the same D1 and show on the old board. Leave the Worker and its secrets in place
for a second try; it is only reachable on workers.dev after rollback.

Time budget for the whole go-live: about 1.5 to 2 hours including checks (Steps 0 to 6 about 55 min, Step 7 about
10 min, Step 8 about 20 min). Customer-facing downtime only during Step 7, about 1 to 5 min.

---

## What could make the Pages auto-build interfere

- The Pages project is git-connected to the OLD repo `Arquilla-Solutions/LentesPuraVida`, `main`, with automatic
  production deploys on. A push to that old repo's `main` creates a new Pages production deployment. After the domain
  moves to the Worker this does not change the live site, but it changes the rollback target: re-check Step 0.3 right
  before the move.
- Pushes to `Arquilla-Solutions/LentesPuraVida-main` (including `nextjs`) do not build Pages today. Do not reconnect
  the Pages project to `LentesPuraVida-main`, and do not merge `nextjs` into `main`.
- Do not run the old `npm run deploy` in the Astro repo (`wrangler pages deploy ... --branch=main`): it publishes to
  the Pages project directly.
- Keep the Pages project after the move (do not delete it): it is the rollback.

## Unknowns
- Whether removing a Pages custom domain also deletes its CNAME automatically (Step 7.2 checks).
- Whether the Resend key exists yet and has sending access (Step 0.5).
- `ADMIN_EMAILS` includes dad (jarceq@lentespuravida.com), approved Dec 10. Pages var and Access policy already updated separately. RESEND_API_KEY to be created (sending-only) at deploy time.

---

## Go-live record (2026-12-10)
- Worker `lentespuravida-next` live on `lentespuravida.com` and `www.lentespuravida.com` (custom domains via `routes` in `wrangler.jsonc`), version 949c3fba-47e7-4152-b754-e26044f0f96a.
- Pages project `lentespuravida` kept as rollback, production deploy still 620d0e9f-9061-4145-8598-f2532611dc93; its custom domains were removed and the two web CNAMEs deleted (mail records untouched).
- `ORDER_EMAIL_TO` = sebastian@lentespuravida.com, jarceq@lentespuravida.com, sebastian@arquillasolutions.com (the first address bounced and is on the Resend suppression list).
- The workers.dev URL is off since the routes deploy (404). To use it again for a test, set `"workers_dev": true` and redeploy.
- Zone HSTS (Cloudflare setting, max-age 1 year, no includeSubDomains) is what browsers see; the Worker's own header is overridden by it.
- Plain http:// is redirected to https by the zone's Always Use HTTPS.
