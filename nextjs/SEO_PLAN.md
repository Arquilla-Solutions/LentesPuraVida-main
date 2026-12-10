# Lentes Pura Vida: SEO and AEO plan (branch `seo`, 2026-12-10)

Goal (Sebastian): rank in Costa Rica for glasses for children, women, unisex, "for everything".
Sources: `seo-research/RESEARCH_NOTES.md` and `suggest.txt` (Google autocomplete gl=cr hl=es, CR competitor sites).
**No search-volume data exists.** Every priority below is an estimate from autocomplete presence (with or without a
"costa rica" suffix), competitor focus and buying intent. Do not quote these as volumes.

## 1. Keyword map

Priority: A = build/defend first, B = next, C = long tail (estimates).

| Term (CR phrasing) | Target URL | Intent | Priority (est.) |
|---|---|---|---|
| lentes graduados costa rica / lentes recetados costa rica / lentes costa rica | `/` | buy | A |
| optica en linea costa rica / lentes en linea graduados / comprar lentes con receta online | `/lentes` | buy | A |
| lentes con receta baratos / lentes baratos costa rica / anteojos baratos costa rica | `/` and `/guias/precio-de-lentes-graduados-en-costa-rica` | buy, compare | A |
| lentes graduados para mujer / lentes para mujer modernos / lentes de aumento para mujer modernos | `/lentes/mujer` | buy | A |
| lentes graduados para hombre / lentes para hombre de moda / lentes de aumento para hombre | `/lentes/hombre` | buy | A |
| lentes unisex graduados | `/lentes/unisex` | buy | B |
| lentes para niños costa rica / lentes para niños flexibles / lentes para niños de 7, 10, 12 años | `/lentes/ninos` | learn, then buy | A (guide now, store later) |
| examen de la vista para niños costa rica | `/lentes/ninos` (section "La receta y el examen") | learn | C (we do no exams; we answer the question) |
| lentes luz azul costa rica / lentes para computadora costa rica / lentes luz azul para que sirve | `/lentes-y-tratamientos/luz-azul` | learn, buy | A |
| lentes fotocromáticos costa rica / lentes graduados que se oscurecen con el sol / para que sirven | `/lentes-y-tratamientos/fotocromaticos` | learn, buy | A |
| lentes progresivos costa rica / precio de lentes progresivos en costa rica / progresivos y bifocales | `/lentes-y-tratamientos/progresivos` | learn, buy | A |
| lentes de sol graduados costa rica / lentes polarizados costa rica | `/lentes-y-tratamientos/lentes-de-sol-graduados` | buy | B |
| lentes antireflejo costa rica / para que sirven / para conducir de noche | `/lentes-y-tratamientos/antirreflejo` | learn | B |
| lentes alto indice 1.67 / 1.74 / vs policarbonato | `/lentes-y-tratamientos/alto-indice` | learn | B |
| tipos de lentes / lentes oftálmicos | `/lentes-y-tratamientos` | learn | B |
| como leer receta de lentes | `/guias/como-leer-su-receta` | learn (AEO) | A |
| distancia pupilar como medir / normal / online | `/guias/distancia-pupilar` | learn (AEO) | A |
| precio de lentes graduados costa rica / cuánto cuestan los lentes | `/guias/precio-de-lentes-graduados-en-costa-rica` | compare | A |
| lentes para mujer cara redonda / ovalada; lentes para hombre cara redonda; según su rostro | `/guias/lentes-segun-su-cara` (+ mujer/hombre copy) | learn, then buy | B |
| lentes de acetato ventajas y desventajas / acetato vs metal | `/guias/materiales` | learn | C |
| lentes redondos mujer / hombre | `/lentes/forma/redondos` | buy | B |
| lentes rectangulares / lentes cuadrados | `/lentes/forma/rectangulares`, `/lentes/forma/cuadrados` | buy | C |
| lentes para leer costa rica | `/lentes-y-tratamientos/progresivos` (lectura row) and `/lentes` | buy | C |
| envío de lentes a todo costa rica / lentes heredia, alajuela, cartago... | `/envios-y-garantia` (7 provinces, no city pages) | trust | C |
| lentes cat eye / aviador | none: 0 frames with that shape. Do not build. | - | skip |
| aros para lentes costa rica | none until Sebastian allows "aros" in copy | buy | B if allowed |

## 2. What was built on this branch (page plan)

- **`/lentes/ninos`** now a real page (was a 302 to `/lentes`): how to choose kids' glasses (flexible, policarbonato,
  size, bridge, temples), signs a child needs glasses, the receta and exam (we do no exams), care, FAQ. Honest notice:
  kids models are coming soon. No fake products. WhatsApp CTA "Escríbanos y le ayudamos a elegir".
- **Mujer / Hombre / Unisex / Todos:** unique copy under the grid (who it is for, face shapes, named models, materials,
  lens types) + FAQ (FAQPage). Grid and filters stay on top. Note: all 28 visible frames are tagged unisex and appear in
  all three categories, so the copy and named picks are what makes each page different.
- **Lens option pages** (only things the cart offers): luz-azul, fotocromaticos, antirreflejo, alto-indice,
  lentes-de-sol-graduados (polarizados), progresivos (incl. bifocales and lectura). Hub `/lentes-y-tratamientos` links each.
- **Guides:** `/guias` hub + como-leer-su-receta (HowTo), distancia-pupilar (HowTo), precio-de-lentes-graduados-en-costa-rica,
  lentes-segun-su-cara, materiales.
- **Shape landings** (3+ frames each): rectangulares (17), cuadrados (6), redondos (5, incl. 1 ovalado).
- **Envíos:** "Envío a todo Costa Rica" heading, 7 provinces, canton examples, shipping FAQ (FAQPage). No city pages.
- Every content page: answer-first paragraph (40 to 60 words, tested), H2s phrased as questions, FAQ, Article or HowTo,
  BreadcrumbList, related links, WhatsApp CTA, link into `/lentes`.
- Site-wide: Organization/OnlineStore/Optician + contactPoint (WhatsApp, es), WebSite, hreflang es-CR + x-default,
  og:locale es_CR, Product priceValidUntil (end of next year), descriptive alt text, footer "Guías" column, home SEO text
  links, sitemap with lastmod (54 URLs), `/llms.txt`.

## 3. Priorities after this branch (estimates)

1. Launch, then Search Console + sitemap (off-site list below). Nothing ranks before Google can crawl it.
2. Google Business Profile as a service-area business: the biggest lever for "lentes + ciudad" and branded searches.
3. Kids frames in the catalog (decision below). `/lentes/ninos` is a guide today; with 3+ real kids frames it becomes
   a store page with an ItemList, which is what "lentes para niños costa rica" buyers want.
4. Real reviews on Google (plan below). They feed the local pack and trust; the site's 4,9 stays as decided.
5. Own photos (already parked with ads). Image search for "lentes redondos mujer" etc. rewards original photos.
6. Next content, only if Search Console shows impressions: "lentes para leer", "examen de la vista" (what to ask, not
   where), "cómo saber mi talla de lentes", progresivos price page in colones if Sebastian wants public prices.

## 4. Competitors and how they rank (from the research notes)

- **Ópticas Visión** (Shopify, 126 to 140+ branches): collection per segment incl. `/collections/lentes-oftalmicos-para-ninos`,
  brand pages, free shipping over ₡60.000, 2nd unit 40 to 50% off. Wins segment and brand terms by size.
- **Ópticas Jiménez / Outlet Jiménez** (9+ branches, heavy TikTok): combos from ₡15.900, progresivos from ₡41.900, free exam.
- **Óptica Central, Visual Pro, Galia:** colón price lists; Galia's blog "¿Cuánto cuestan los lentes?" ranks for price intent.
- **Gollo, Medical Óptica (2x1), Siloé Kids, OptoKids (pediatric), Óptica360, Óptica Óptima, Novex, Solivo, CCSS lab**
  (a Teletica article about the CCSS lab ranks).
- **Yaxa** (marketplace): long FAQ blocks on every product ("¿Cuál es el precio en Costa Rica?", "¿Cuánto tarda?"),
  which answer engines quote.
- **Takeaways:** chains win city/local and brand terms; ópticas win price intent with colón lists; marketplaces win long
  tail with FAQ blocks; **nobody local has strong how-to content in CR Spanish** (DP, receta, which lens). That is the
  open lane this branch takes.

## 5. Risks

- **Price comparison vs outlet combos.** Outlets sell frame + single-vision lens + antirreflejo from ₡15.900 to ₡25.000
  (about $30 to $50). The site's "En óptica $80+ / $110+" compares against regular ópticas, not outlets. A shopper who
  checks may feel misled. The price guide never claims "the cheapest" and tells people to compare what each price
  includes. Sebastian kept the comparisons (2026-12-10); listed again under decisions because SEO makes the price page visible.
- **Same 28 frames in Mujer, Hombre and Unisex.** Google may treat the grids as near-duplicates. Mitigated by unique
  copy, named picks and FAQs per page. Real fix: tag frames by who they suit (needs his call).
- **Store 4,9 / 127 aggregateRating in the Organization JSON-LD** is not tied to reviews on file (accepted by him on
  2026-11-20). Google ignores self-serving review markup for rich results; the risk is a manual action if it is ever
  seen as fake. Not added anywhere new.
- **"Receta de los últimos 2 años"** is the supplier rule (TODAY_LAUNCH L2), now said on 3 pages. Confirm he wants it public.
- **HowTo** no longer shows as a Google rich result; it still helps other engines read the steps. Harmless.
- **robots.txt** keeps his earlier blocks on GPTBot, CCBot, Google-Extended and anthropic-ai (training crawlers). Search
  and answer crawlers (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot) are allowed. Blocking
  Google-Extended does not remove the site from Google AI Overviews. Left as is.
- **Prices in page copy:** "$30 o $45 sin graduación" appears in body copy as before; OG/share text has no prices (tested).
- **Domain www vs apex:** www still has no 301 to the apex (his earlier call). Canonicals point to the apex.

## 6. Off-site checklist (for Sebastian; nothing here was done)

1. **Google Business Profile.** None exists (checked 2026-11-18). Create as a *service-area business*: category
   "Óptica" (or "Tienda de anteojos"), hide the address, service area = the 7 provinces, phone/WhatsApp +506 7003 0553,
   website lentespuravida.com, hours as he actually answers WhatsApp. Google verifies by video or postcard; he does it.
2. **Google Search Console** (after the site is live on the new build): verify the domain with a DNS TXT record in
   Cloudflare, submit `https://lentespuravida.com/sitemap.xml`, request indexing for `/lentes/ninos` and the 5 guides.
3. **Bing Webmaster Tools:** import from Search Console (one click), submit the sitemap. Bing's index also feeds Copilot and, in part, ChatGPT search.
4. **Directories (real and relevant only):** Páginas Amarillas Costa Rica (paginasamarillas.co.cr) free listing; Facebook
   business page and Instagram business profile (then add both to `sameAs`); WhatsApp Business catalog with the 28 models
   and a link to each product page.
5. **Backlinks (ideas, ask first):** CR parenting and school blogs or Facebook groups with the kids guide (back-to-school
   is February in CR: publish/share in January); CR lifestyle press (La Nación Vivir, Teletica, CRHoy) with a "lentes por
   internet: qué revisar" angle; r/costarica answers that link the DP or receta guide where it is genuinely useful;
   Mercado Libre / marketplaces only if he sells there. No paid links, no link farms.
6. **Reviews:** once GBP exists, ask every delivered customer by WhatsApp, two days after delivery (TODAY_LAUNCH L8),
   with the GBP review link: "¿Le quedaron bien? Si tiene un minuto, nos ayuda mucho una opinión en Google: <link>".
   Never offer a discount for a review (against Google policy). Answer every review.
7. **Social profiles:** once Facebook/Instagram exist, send the URLs; we add them to `sameAs` in `app/layout.tsx`.

**What only Sebastian can do:** GBP creation and verification, Search Console and Bing verification (his Google/Microsoft
logins and Cloudflare DNS), social profiles, directory sign-ups, outreach, and the decisions below.

## 7. Decisions needed

1. **"aros" in copy?** It is the CR word for frames (competitors and autocomplete use it: "aros para lentes costa rica").
   The site uses "lentes" only. Allowing "aros" as a search-term variant (in a few headings and FAQs) would let the site
   rank for it. Today the copy scan bans it.
2. **Óptica comparison vs outlet combos from ₡15.900:** keep "En óptica $80+ / $110+" as is (his 12-10 call), or soften
   to "en óptica tradicional" now that the price guide is public.
3. **Kids frames:** add 3+ kids frames with photos (Bound has none) so `/lentes/ninos` can sell, or keep it a guide.
4. **Social profile URLs for `sameAs`:** none verified. Send them when they exist.
5. **"Receta de los últimos 2 años"** shown on the receta guide, kids page and `/lentes` FAQ: OK to say publicly?
6. **Per-category frame tags:** keep all 28 frames in all three categories, or tag some as mostly mujer/hombre so the
   pages differ in products too.
7. **Public lens price ranges** ("progresivos desde ..."): competitors rank with colón price lists. Today the site quotes
   by WhatsApp only. Only if he wants it.
