# Lentes Pura Vida: Next.js rebuild (branch `nextjs`, folder `nextjs/`)

Stack: Next.js App Router on vinext (Vite) for Cloudflare Workers. The Astro site in the parent folder stays intact
and is the reference for copy, data, components, the /api/order contract, D1 schema and the admin board.

## Hard rules (never break)
- Branch only. Never deploy (no wrangler deploy, no vinext-cloudflare deploy, no pages publish), never git push,
  never merge, never touch `main`. The `deploy` script was removed on purpose; do not add it back.
- Never write to the real D1 (`lentes_orders` 020170d5-...). Local D1 only (`wrangler d1 ... --local`). Turnstile
  test keys locally (site 1x00000000000000000000AA, secret 1x0000000000000000000000000000000AA). Never print or
  commit a real secret. `.dev.vars` is gitignored.
- Never read `business-context/private/`.
- No messages, posts, payments, ad changes.
- Usage: build each page once and fix in place. No regenerate-from-scratch passes. Reuse the Astro site's copy,
  data (`../src/data/*`), photos (`../src/assets/Glasses/`) and logic. Screenshots only at milestones.

## Copy rules (Spanish, Costa Rica)
- Casual, warm Costa Rican Spanish, always "usted". Plain human writing. No long dashes (— or –) anywhere, hyphens only.
- Say "lentes". Never "armazón", "armazones" or "montura" (only exception allowed by Sebastian: "solo montura" where a
  price must say it is the frame alone; avoid even that if possible).
- "laboratorio óptico certificado", never "optómetras".
- SINPE Móvil or transferencia only. Never cards.
- No tracked-shipping promises. Use "Le avisamos cuando esté en camino".
- No fixed dollar prices in ad or share copy (OG/share text). Product pages show the frame price only ($30 / $45).
  Lens options never show a price. The total is quoted by a person over WhatsApp.
- Keep: the six testimonials, store rating 4,9, "Hecho en EE.UU.", the $10 exam promo, free shipping over $300.
- No per-frame supplier review counts (no "4.8/5 (1,299 reviews)" per frame). No claims we can't back.
- Exception (Sebastian, Dec 15 2026): KEEP the existing Pexels people photos on the home banners and promo tiles. Do not swap or remove them.
- NO stock or people photos. Frame-only photos (front, side, top). Never use the "on man" / "on woman" / "men" /
  "woman" files.

## Business facts
- WhatsApp business +506 7003 0553 (wa.me/50670030553). Pixel 3281712312220105.
- Cloudflare account a3f0e749a17a6c76456d96070552f767, current prod = Pages project `lentespuravida`, D1 binding `DB`,
  Turnstile site key 0x4AAAAAAGToILnqb02P0HY0 (secret TURNSTILE_SECRET), RATE_SALT, META_CAPI_TOKEN,
  ACCESS_TEAM_DOMAIN / ACCESS_AUD / ADMIN_EMAILS for /admin and /api/admin.
- Quote formula (internal, never on site): (frame cost + lens cost + $30 shipping) x 1.50.

Progress and decisions live in BUILD_NOTES.md in this folder. Keep it current.
