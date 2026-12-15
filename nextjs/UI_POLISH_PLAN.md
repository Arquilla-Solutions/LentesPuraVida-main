# UI polish plan (branch `ui-polish-dec15`, 2026-12-15)

Before shots: `/workspace/research/ui-polish-dec15/before/` (`scripts/ui-shots.mjs` for every page, `scripts/flow-shots.mjs`
for the lens panel, cart, checkout and confirmation; 390 at 2x and 1440). After shots: same names in `../after/`.
Owner's complaint: buttons, spacing and layout; the gold/orange "Escoger lentes" with black text is off brand.
Brand source: `cm-repo/LENTES PURA VIDA/CONTEXT.md` "Brand" (green buttons, navy text, cream/white, gold only for stars).

## 1. The design system (tokens at the top of `app/globals.css`)

**Color** (every text pair AA on its background)

| Token | Value | Use |
|---|---|---|
| `--color-brand` | #06633C | filled buttons, active states, links on hover, checks, progress |
| `--color-brand-dark` | #044A2C | button hover, footer background |
| `--color-brand-deep` | #03371F | button pressed |
| `--color-brand-tint` | #E8F3ED | selected option, notes, avatars |
| `--color-ink` | #13162A (navy) | text, secondary button outline |
| `--color-ink-soft` | #484B5C | secondary text (8.5:1 on white) |
| `--color-ink-subtle` | #5D6070 | captions, meta (6.2:1 on white, 5.6:1 on cream) |
| `--color-cream` | #F7F4EF | alternate sections, summaries, notes |
| `--color-photo` | #F4F2ED | photo panels (warm, one step from cream, so photos never sit in a cold gray box on a warm page) |
| `--color-line` | #E5E0D7 | hairlines, card borders |
| `--color-line-strong` | #8C877E | field borders (3.4:1, meets the 3:1 rule for inputs) |
| `--color-star` | #B07A0A | review stars only (3.6:1 on white). Light #E8C97A on the dark green footer |
| warning note | cream + navy text + ink left rule | replaces the amber #FFF4E0 boxes |

Removed: `--color-accent` #F5A524, `--color-accent-dark` / `--color-gold` #E39212, the amber tone. No gold, orange or
amber anywhere except `.stars`.

**Type** (Figtree, self-hosted, already loaded; no new font request). Weights 400 / 600 / 700 only (800 retired: it
was the "heavy AI headline" look). Headings 700 with -0.01em tracking.
- Body 17px (1.0625rem), line height 1.55. Small 16px. Caption 14px (the smallest size on the site; the 12 and 13px
  texts are gone). H1 30 to 44px, H2 25 to 34px, H3 18px. Buttons 17px / 600. Prices tabular.

**Spacing**: 4/8 scale (`--s-1` 4 ... `--s-8` 64). Section rhythm `--section-y` 40 to 72px. Gutter 20px on phones
(was 16), 32px on desktop. Content max 1240px. Stack gaps inside cards 8/12/16 only.

**Radius**: 8px (buttons, fields, chips' inner items, small boxes), 12px (cards, panels, notes), 16px (big tiles,
banners), pill only for chips and filter pills. **Shadows** (navy based): s = hairline lift, m = hover / sticky bar,
l = drawers and panels. **Borders** 1px `--color-line`; selected = 2px brand.

**Buttons** (one filled button per area)
- Primary: green fill, white text, 52px on phones (`btn-lg`) / 48px default, 8px radius, 600 weight. Hover dark green
  plus a 1px lift and soft shadow; press scale 0.98 and deep green. Disabled 50%.
- On a green band: white fill, green text (`btn-primary--light`, `.btn-on-dark`).
- Secondary: white, 1.5px navy outline, navy text; hover navy tint background (no full inversion flash).
- Tertiary: navy text link with a 1.5px underline; hover green. Compact (sticky bar, sheet): 48px.
- Every tap target at least 44x44 (quantity buttons, chips, sort, filter, links in the cart).

**Fields**: 52px tall, 1px `--color-line-strong`, 8px radius, 17px text (no iPhone zoom), label above in 600,
help text under in `ink-subtle`. Focus: green border + 3px green ring at 25%. Error: red border + message under.

**Focus rings**: 2px green outline, 2px offset everywhere; white on green backgrounds.

**Motion** (all off under `prefers-reduced-motion`)
- Durations: 150ms (hover, press, color), 220ms (panels, steps, bars), 300ms (scroll reveal). Easing
  `cubic-bezier(.2,.7,.2,1)` out; closing 160ms ease-in.
- Scroll: sections and cards fade up 12px as they enter (one IntersectionObserver, cards staggered 50ms per column).
  Only elements below the first screen animate, so no flash and no layout shift.
- Lens panel: each step slides in from the right (from the left when going back), progress bar grows.
- Drawer, phone menu, filter sheet, lens panel: slide + scrim fade on open AND close.
- Buttons lift/press; product cards: gentle photo zoom and swap to the side view on desktop hover; color swatch:
  ring grows in with a small pop.

## 2. Every inconsistency found (before shots), with the fix

Site-wide
1. Primary buttons are amber #F5A524 with black text (Escoger lentes, Agregar al carrito, Seguir, Continuar con el
   pedido, Confirmar pedido, Ver lentes, home banners): off brand. -> green with white text everywhere.
2. Hover state darkens amber to #E39212 (orange). -> dark green.
3. Cart count badge amber with black text. -> green badge, white text.
4. Footer WhatsApp button amber on dark green. -> white button, green text.
5. Home banner "Desde $30" circle tag amber. -> white disc, green text.
6. Home banner 3 and the free-shipping promo tile use the amber tone background. -> mint tone, green button.
7. Review stars in orange #E39212 (fails 3:1, reads orange). -> one star gold #B07A0A, the only gold on the site.
8. Warning notes (receta warning, "La receta de Versus nos la manda", "Falta su receta") in amber #FFF4E0 boxes.
   -> cream note with a navy rule and navy text.
9. `.pull` quote rule in amber. -> green.
10. Ink is near-black #15171A, brand says navy #13162A. -> navy text, navy-based shadows and scrims.
11. Surfaces mix a cold gray (#F5F6F7, #F4F5F6, #EEF1F4) with the warm logo green; brand says cream #F7F4EF. -> warm
    cream sections and photo panels, warm hairlines.
12. Headings at weight 800 with tight tracking (the "AI headline" look in DESIGN_BRIEF). -> 700, -0.01em.
13. Text sizes 12 and 13px for real content (trust captions, card "En óptica", swatch "+1", badges, receta column
    hints, kicker, breadcrumbs). -> 14px minimum; body 17, small 16.
14. Gutter 16px on phones feels cramped next to 2-column cards. -> 20px.
15. Focus ring on inputs is a pale 2px tint, hard to see. -> green border + 25% ring.
16. Field borders gray #9AA0A8 (cold). -> warm #8C877E, same 3:1.
17. Radii drift (6, 10, 14 plus odd 4/5px on badges, thumbnails, dots). -> 8 / 12 / 16 only.
18. Secondary button hover flips to a solid black block (harsh flash). -> soft tint.
19. Scroll reveal only on a few info pages; product grids, tiles and steps pop in flat; reveal takes 600ms. -> one
    system, 300ms, staggered cards.
20. Drawers, menu, filter sheet open with no motion and vanish instantly on close. -> slide/fade in and out.

Header and menus
21. Phone header WhatsApp icon in WhatsApp green #1FAE53 next to the logo green: two greens. -> brand green icon.
22. Desktop mega menu "Por precio" pills on gray, the rest are plain links. -> same cream pills, hover tint, 44px.
23. Phone menu section labels uppercase gray 13px with wide tracking (pill-label habit). -> 14px, 600, sentence case.
24. Phone menu sub links 17px regular but top rows 17px 700; spacing under group titles uneven. -> consistent rows.

Home
25. Hero banner primary (amber) + every tile has its own filled button: many primaries per screen. -> green banner gets
    the white button, light tiles get green primary, offer tiles keep outline secondary.
26. Rail arrows are black discs (heavy) while hero arrows are white. -> all white with hairline + shadow.
27. "Lo que dicen nuestros clientes" score row: 4,9 at 800 and orange stars. -> 700, gold stars.
28. Help strip: 68px navy outlined circles look like empty buttons. -> 60px green-tint discs, green icons, small lift on hover.
29. Trust badges captions 12px gray. -> 14px.
30. Category tiles text 13px. -> 16px.
31. Card names 15px, "En óptica" 12px. -> 17 / 14px.

Catalog
32. "Filtrar" (black 1.5px outline, 48px) next to the sort select (gray 1px, 44px): mismatched heights and borders.
    -> both 44px, same 1.5px navy border and radius.
33. Category chips 40px tall (under the 44px rule). -> 44px.
34. Filter options 40px rows. -> 44px.

Product page (the complaint)
35. "Escoger lentes" and the phone sticky bar button amber with black text. -> green, white text (#1).
36. On a 390 phone the first screen ends on the color swatches, half covered by the sticky bar; the thumbnails row
    under the gallery repeats the dots and pushes the button off screen. -> thumbnails hidden on phones (swipe + dots
    stay, desktop keeps them), tighter info stack, so the price, colors and the main button fit the first screen and
    the sticky bar only appears after scrolling past it.
37. Selected swatch ring is a thick black circle that touches the swatch. -> 2px navy ring with a white gap, pop-in.
38. Sticky bar: product thumbnail floats without a panel, text 15px. -> photo on the warm panel, 16px, 48px button.
39. Medidas boxes 12px labels; "Peso" wraps alone on a second row at 390. -> 14px labels, 2x2 grid on phones.
40. Gallery dots 7px gray on gray. -> 8px, navy at 25%, active green and wider.

Lens panel
41. All primary buttons amber (Guardar receta y seguir, Seguir, Agregar al carrito). -> green.
42. Steps change instantly; nothing tells the eye it moved forward. -> slide in by direction; bar animates.
43. Option cards hover turns gray-blue (#F5F6F7) with a gray border. -> cream hover, navy border; selected green.
44. Receta table column hints 12px, selects 15px. -> 14px hints, 17px values.
45. Top row (Atrás, Paso x de 5, Cerrar): checked, already 56px with 44px targets. The step count now uses tabular
    numbers so it does not jitter between steps.

Cart (drawer and page)
46. "Ver el carrito" link looked green in the drawer shot. Checked: that was its hover state (the mouse sat there
    after the tap); it is the same navy tertiary link as the others. No change.
47. Quantity stepper buttons 40px tall. -> 44px.
48. Drawer foot cream band holds the green "Continuar" plus the link; summary rows 15px. -> 16px rows, consistent gaps.

Checkout and confirmation
49. Confirmar pedido, Continuar a la entrega, Revisar el pedido amber. -> green.
50. Step indicator numbers hidden on phones, labels 15px gray. -> 16px, done steps navy, current green bar.
51. Recap boxes (Contacto, Entrega) cream on a white card with "Editar" 36px. -> 44px Editar.
52. Confirmation "Falta su receta" amber box. -> cream note (#8).

Footer and info pages
53. Footer link text 15px at 82% white. -> 16px at 88% white (AA on dark green).
54. Pay badges 13px. -> 14px.
55. Info pages: the $10 circle, timeline numbers and lens tags use mixed sizes (36, 28, 64px) and the "lens-tag"
    pill 13px. -> step circles 36px (34px in the compact timeline), numbers 15px/700, tags 14px.
56. `/como-funciona` "Ver lentes" small amber button. -> green.

Total: 56 items found, 54 changed, 2 checked and left as they were (45, 46).

## 3. Found while verifying (after shots, fixed in the same pass)
57. Receta table: "izquierdo" ran into the first select at 390. -> label column 64px.
58. Phone sticky bar: "$45 sin graduación" wrapped to 3 lines. -> one line; the thumbnail hides under 420px wide.
59. "¿Cómo leo mi receta?" link broke across two lines. -> kept on one line.
60. Cart summary "Lentes graduados" wrapped next to "Se cotizan por WhatsApp". -> label kept on one line.
61. Phone product page: the main button still sat partly under the first screen. -> photo panel 3:2 on phones
    (4:3 on desktop) and a tighter stack; price, colors and "Escoger lentes" now fit the first screen of a 390x844
    phone, and the sticky bar only appears after scrolling past the button.

Grand total changed: 59 (54 + 5).
