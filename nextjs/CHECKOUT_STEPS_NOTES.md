# Order flow and top menu rebuild (branch `checkout-steps-dec15`, 2026-12-15)

Local only. Nothing deployed, pushed or merged, nothing written to the real D1, no email or WhatsApp sent.
Spec: EyeBuyDirect's flow in `/workspace/research/ebd-flow/`. Screenshots of the result: `/workspace/research/lpv-new-flow/`.

## What changed

1. **Product page.** Photos, name, frame price (with the óptica comparison), color picker, one "incluye" line, ONE
   main button **Escoger lentes**, and a small "¿Dudas? Escríbanos por WhatsApp" text link. Gone from the buy box:
   the lens-type radios, the extras checkboxes, the trust list and the second WhatsApp button. The phone sticky bar
   now also shows while the main button is still below the first screen, so "Escoger lentes" is always one tap away.
   Below the fold is unchanged (incluye, medidas, accordions, related frames, JSON-LD).
2. **Lens panel** (`src/components/lens/`), like EyeBuyDirect's: right panel 480px with the page dimmed on desktop,
   full screen on phones. Frame thumbnail + name + color + frame price on top, "Paso x de 5" with a bar, Atrás, Cerrar.
   - Uso: Visión sencilla, Lectura, Progresivos, Sin receta, No estoy seguro (big cards, tap = next).
   - Receta (skipped for Sin receta): Escribirla ahora (OD/OI table with Esfera, Cilindro, Eje from the existing
     EyeBuyDirect ranges; ADD row only for Progresivos and Lectura; DP with "Tengo 2 números de DP"), Subir foto de
     la receta, or Enviarla después por WhatsApp. Validation: eje required with cilindro (eje disabled without it),
     ADD required for progresivos/lectura, both DP numbers when "2 números", an all-zero receta refused; a soft
     warning (not blocking) when one eye is + and the other −, or the eyes differ by 3 or more.
   - Color del lente: Transparente, Filtro de luz azul, Fotocromáticos, Sol / tinte.
   - Grosor (skipped for Sin receta): Estándar, Más delgado, Ultra delgado, the one note ("Las recetas fuertes pueden
     necesitar un lente más delgado. Se lo confirmamos por WhatsApp."), and an optional "Agregar antirreflejo"
     checkbox (see open question 1).
   - Resumen: every choice as a row; tapping a row jumps to that step and comes back to the summary. The one price
     line: "Le confirmamos el precio final de los lentes por WhatsApp antes de cobrar." Then Agregar al carrito
     (or Guardar cambios when editing). No lens price anywhere.
   - The panel code loads on the first open (`LensPanelHost` in the layout, `React.lazy`; 5 KB gzip), and product
     pages preload it when idle. Pages stay static.
3. **Cart (drawer and /carrito).** Each pair shows color, its lens choices and a short receta line
   ("OD -1.25 -0.50 x90 Adic +2.00 · OI -1.00 · DP 63", or "Foto por WhatsApp"), quantity, **Editar lentes** (reopens
   the panel prefilled, at the summary) and Quitar with Deshacer. Summary: frame subtotal, "Lentes graduados: Se
   cotizan por WhatsApp", "Envío: Gratis desde $300". Removed: the 3-card "otro par" block, the trust lists, the
   per-line "se cotizan" repeat. One small line instead: "¿Otro par para la casa o la familia? ... Ver lentes".
4. **Checkout: 3 steps** with an indicator (done steps are clickable): 1 Contacto (nombre, WhatsApp, email opcional),
   2 Entrega (provincia, cantón, distrito opcional, dirección exacta opcional), 3 Confirmar (each pair with its lens
   choices and receta, a note when a receta comes by WhatsApp, contact and delivery recap with Editar, SINPE Móvil
   or transferencia preference as before, subtotal, the one price line, Confirmar pedido). Minimal chrome: logo +
   "Volver al carrito"; the promo bar, main menu and footer are hidden on /checkout (`[data-checkout]` + CSS
   `:has()`). The receta is no longer asked here. Submission is unchanged: WhatsApp opens from the tap with the
   order written, POST /api/order with Turnstile, Pixel Lead only after the save, /pedido-recibido.
5. **Confirmation page** lists each pair with its receta; if a receta still has to come ("Falta su receta"), it says
   so, with a **Compartir la foto de la receta** button where the phone can share files (Web Share API).
6. **Top menu.** One sticky row: logo left, centered menu, small WhatsApp (number from 1280px) and cart right.
   Mujer, Hombre, **Todos los lentes** (mega: Categoría, Por forma with frame thumbnails to the shape landing pages,
   Por precio $30 / $45 pills, a "Todos los modelos" tile), **Tipos de lentes** (mega: Según su receta, Color y
   tratamientos, Guías, linking the existing lens-option pages), Cómo funciona. Opens on hover (short delay), click,
   Enter/Space/ArrowDown; closes on Esc (focus back), outside click, or focus leaving. The old second category row is
   gone. Phone: menu left, centered logo, WhatsApp + cart right; the menu is a full-height sheet (full width on
   phones) with accordion sections, 48 to 56px rows, WhatsApp at the bottom.
7. **Copy kept true:** sentences that said the receta is typed "al confirmar el pedido", or that extras are marked
   "en el carrito", now say "al escoger sus lentes" (home/como-funciona FAQ, STEPS, 8 lines in guides). No other
   copy changed. Testimonials, ratings, "Hecho en EE.UU.", the $10 exam promo, free shipping over $300 untouched.

## How the per-pair data maps (no database migration)

| Panel choice | Cart line (`lpv_cart_v1`) | /api/order item | D1 | Email / board |
|---|---|---|---|---|
| Uso | `lens`: sencilla, lectura, progresivos, **sinreceta** (new), nose | `lens` | `order_items.lens` | "Uso: ..." (label from meta) |
| Color del lente | in `extras`: azul, fotocromaticos, **sol** (new); transparente = none | `extras` | `extras_json` | "Color del lente: ..." (default Transparente) |
| Grosor | in `extras`: **delgado**, **ultradelgado** (new); estándar = none | `extras` | `extras_json` | "Grosor: ..." (default Estándar) |
| Antirreflejo | `extras`: antirreflejo | `extras` | `extras_json` | "Extras: Antirreflejo" |
| Receta | `rx: {prescription, rx, for}`; modes typed, **photo** (new), whatsapp, none | `rx_override` on EVERY pair | `rx_override_json` | per pair: table + copy buttons, or the "llega por WhatsApp/foto" note |
| Distrito, dirección | checkout fields | `district`, `address_line` (new, optional) | existing `orders.district`, `orders.address_line` | address line in the email; the board already shows and edits them |

- `orders.prescription` (CHECK typed/whatsapp/none, unchanged) gets a summary: whatsapp if any pair's receta comes
  by WhatsApp or photo, else typed (first typed receta in `rx_json`), else none. The board shows "Una por par" and
  hides the order-level receta block when every pair has its own.
- Validator (`src/lib/server/validate.ts`): accepts the new ids; at most one lens color and one thickness per pair;
  "photo" only inside `rx_override` and without numbers; a Sin receta pair cannot carry a receta; district 80 and
  address 300 characters, cleaned like every other text. Unknown fields are still refused.
- Old carts migrate on read (`migrate()` in `src/lib/cart.ts`): no receta = "La envía después por WhatsApp";
  polarizados reads as Sol / tinte, alto índice as Más delgado; stacked colors collapse to the first one.
- Receta photo: the backend has no file upload (orders are JSON in D1), so the photo is never uploaded. It stays in
  the phone's IndexedDB (`src/lib/rx-photo.ts`), the panel says so plainly, and the confirmation page offers to
  share it to WhatsApp. The order says "Foto por WhatsApp". CSP `img-src` gained `blob:` for the preview only.

## Files

New: `src/components/lens/{LensPanel,LensPanelHost,RxForm}.tsx`, `src/components/MainNav.tsx`, `src/lib/menu.ts`,
`src/lib/lens-panel.ts`, `src/lib/rx-photo.ts`, `scripts/flow-shots.mjs`.
Changed: `src/lib/{store,cart,security-headers}.ts`, `src/lib/server/{validate,email}.ts`, `app/api/order/route.ts`,
`admin/board.js` (+ regenerated `src/lib/server/admin-assets.gen.ts`), `src/components/{Header,MobileMenu}.tsx`,
`src/components/product/{ProductHero,ProductPage}.tsx`, `src/components/cart/{CartList,CartDrawer,CartPage,CartSummary}.tsx`,
`src/components/checkout/{Checkout,Confirmation}.tsx`, `app/checkout/page.tsx`, `app/layout.tsx`, `app/globals.css`,
`src/data/{content,guides}.ts`, `app/como-funciona/page.tsx`, tests (`validate`, `email`, `capi`, `security-headers`).
Removed: `src/components/cart/{LensPicker,SecondPair}.tsx`, `src/components/checkout/RxFields.tsx`.

## Test results (2026-12-15, production build on the local runtime, port 8797)

| Check | Result |
|---|---|
| `npm run build` | pass |
| `npm run typecheck` | pass |
| `npm test` | 86/86 pass (was 77; new: lens panel choices, one color/one thickness, photo mode, sin receta, district/address, email per-pair lines) |
| `npm run test:urls` | pass |
| `npm run test:seo` | pass |
| `scripts/flow-shots.mjs` (390 + 1440) | no page errors, no horizontal overflow; 2 LOCAL orders saved (201): LPV-M93S4, LPV-2CPPM |

Local D1 for those orders: pair 1 `progresivos`, `["fotocromaticos","delgado","antirreflejo"]`, typed receta with
ADD and DP in `rx_override_json`; pair 2 `sencilla`, `["azul"]`, `{"prescription":"photo"}`; district "Tres Ríos" and
the address in their columns. Server log: `order email skipped ... reason=no RESEND_API_KEY` (fail soft, nothing sent).

**Local server note:** since the go-live commit, `wrangler.jsonc` has the custom-domain routes, so plain
`npm run start` makes local requests look like lentespuravida.com and the Turnstile TEST secret is (correctly)
refused: every local order answers 403 "turnstile". Start it with
`npm run start -- --port 8797 --local-upstream localhost:8797` and browse `http://localhost:8797`.

## Left open

- `tests/e2e/order.e2e.mjs` and `scripts/shots.mjs` still drive the old buy box and the old checkout, so they fail
  now. `scripts/flow-shots.mjs` covers the same path (cart, checkout, a real local order) for this flow; the e2e
  WhatsApp-message and D1 assertions should be ported to the panel before go-live.
- The Astro site in the parent folder is untouched and does not know the new lens ids (it has its own order API).

## Questions for Sebastian

1. **Antirreflejo:** your brief lists only three thickness options. I kept antirreflejo as one optional checkbox on the
   Grosor step, because the old checkout sold it and the guides promise it. Keep it, or drop it?
2. **Sin receta** skips the receta and the thickness step (3 steps instead of 5). OK?
3. **Luz azul + fotocromáticos together:** the panel picks one lens color (like EyeBuyDirect). The guide now says to ask
   by WhatsApp for both. OK, or should they combine?
4. **Receta photo:** it is shared from the phone to WhatsApp after the order (never uploaded). A real upload would need
   R2 storage and a privacy page update. Want that later?
5. **Distrito and dirección** are optional at checkout ("si prefiere, nos la da por WhatsApp"). Make them required?
6. The header claim "hasta 60% menos que en la óptica" left the header with the second menu row. It is still on the
   home page and in the meta description.
