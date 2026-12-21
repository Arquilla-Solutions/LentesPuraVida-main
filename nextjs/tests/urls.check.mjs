// Every live URL must answer with real content (the 38 live URLs plus the pages from the SEO pass). Run against a running server:
//   npm run build && npm run start   then   BASE=http://localhost:8787 npm run test:urls
// Checks: the 38 sitemap URLs (copied from /workspace/out/lentes-prelaunch/live-sitemap-paths.txt) + /carrito,
// /checkout, /pedido-recibido answer 200 with one h1, a title (<= 70 chars), a description (<= 165), a canonical,
// OG tags with no dollar price; noindex where it must be; redirects; a real 404; the admin refuses without Access.
const BASE = process.env.BASE ?? "http://localhost:8787";
const SITEMAP = ["/","/lentes","/lentes/mujer","/lentes/hombre","/lentes/unisex","/lentes/bandon","/lentes/november","/lentes/versus","/lentes/milo","/lentes/drums","/lentes/apollo","/lentes/structure","/lentes/chistopol","/lentes/soul","/lentes/glider","/lentes/craig","/lentes/robbie","/lentes/central","/lentes/adept","/lentes/jerauld","/lentes/saint-lou","/lentes/sutherlin","/lentes/delaware","/lentes/danny","/lentes/moody","/lentes/district","/lentes/grace","/lentes/warren","/lentes/yolo","/lentes/potter","/lentes/brodie","/lentes/corvallis","/lentes/legendary","/como-funciona","/lentes-y-tratamientos","/sobre-nosotros","/envios-y-garantia","/privacidad"];
// Added by the SEO/AEO pass (branch seo). /lentes/ninos was a 302 to /lentes before; now a real page.
const NEW = ["/lentes/ninos","/guias","/guias/como-leer-su-receta","/guias/distancia-pupilar","/guias/precio-de-lentes-graduados-en-costa-rica","/guias/lentes-segun-su-cara","/guias/materiales","/lentes-y-tratamientos/luz-azul","/lentes-y-tratamientos/fotocromaticos","/lentes-y-tratamientos/antirreflejo","/lentes-y-tratamientos/alto-indice","/lentes-y-tratamientos/lentes-de-sol-graduados","/lentes-y-tratamientos/progresivos","/lentes/forma/rectangulares","/lentes/forma/cuadrados","/lentes/forma/redondos",
  // SEO Phase 1 (Dec 20, 2026): the FAQ hub.
  "/preguntas-frecuentes"];
const NOINDEX = ["/carrito", "/checkout", "/pedido-recibido"];
let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log("FAIL", msg); } };
const get = (p, init) => fetch(BASE + p, { redirect: "manual", ...init });
const meta = (html, re) => (html.match(re) || [])[1] ?? "";

for (const p of [...SITEMAP, ...NEW, ...NOINDEX]) {
  const res = await get(p);
  const html = await res.text();
  const title = meta(html, /<title>([^<]*)<\/title>/);
  const desc = meta(html, /<meta name="description" content="([^"]*)"/);
  const robots = meta(html, /<meta name="robots" content="([^"]*)"/);
  const ogd = meta(html, /<meta property="og:description" content="([^"]*)"/);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  ok(res.status === 200, `${p} status ${res.status}`);
  ok(h1 === 1 || NOINDEX.includes(p), `${p} has ${h1} h1`);
  ok(title && title.length <= 70, `${p} title length ${title.length}: ${title}`);
  ok(desc && desc.length <= 165, `${p} description length ${desc.length}`);
  ok(/<link rel="canonical" href="https:\/\/lentespuravida\.com/.test(html), `${p} canonical`);
  ok(!/\$\d/.test(ogd), `${p} og:description has a dollar price: ${ogd}`);
  if (NOINDEX.includes(p)) ok(/noindex/.test(robots), `${p} must be noindex`);
  else ok(!/noindex/.test(robots), `${p} must be indexable`);
  ok(/application\/ld\+json/.test(html), `${p} JSON-LD`);
  console.log(String(res.status), p.padEnd(26), `h1=${h1}`, `title=${title.length}`, `desc=${desc.length}`, robots.includes("noindex") ? "noindex" : "");
}
const expect = async (p, status, loc) => {
  const res = await get(p);
  const at = res.headers.get("location") ?? "";
  ok(res.status === status && (!loc || at.endsWith(loc)), `${p} -> ${res.status} ${at} (want ${status} ${loc ?? ""})`);
  console.log(String(res.status), p.padEnd(26), at);
};
await expect("/lentes/ninos/", 308, "/lentes/ninos");
await expect("/lentes/", 308, "/lentes");
await expect("/lentes/bandon/", 308, "/lentes/bandon");
await expect("/como-funciona/", 308, "/como-funciona");
const nf = await get("/no-existe");
ok(nf.status === 404 && /No encontramos esta página/.test(await nf.text()), "/no-existe real 404 page");
console.log(String(nf.status), "/no-existe");
await expect("/lentes/no-existe", 404);
for (const p of ["/admin", "/admin/board.js", "/api/admin/orders", "/api/admin/meta", "/api/admin/orders/1", "/%61dmin", "/ADMIN", "/admin%2fboard.js", "/api/%61dmin/orders", "/Api/Admin/orders"]) {
  const res = await get(p, { headers: { "Cf-Access-Jwt-Assertion": "a.b.c" } });
  ok(res.status === 403 || res.status === 400, `${p} must be refused, got ${res.status}`);
  console.log(String(res.status), p);
}
const patch = await get("/api/admin/orders/1", { method: "PATCH", headers: { "Content-Type": "application/json", Origin: BASE }, body: "{}" });
ok(patch.status === 403, `PATCH admin must be 403, got ${patch.status}`);
console.log(String(patch.status), "PATCH /api/admin/orders/1");
const sm = await (await get("/sitemap.xml")).text();
ok((sm.match(/<loc>/g) || []).length === SITEMAP.length + NEW.length, `sitemap has the ${SITEMAP.length + NEW.length} URLs`);
for (const p of [...SITEMAP, ...NEW]) ok(sm.includes(`<loc>https://lentespuravida.com${p === "/" ? "/" : p}</loc>`), `sitemap lists ${p}`);
console.log(fail ? `\n${fail} FAILED` : "\nall URL checks passed");
process.exit(fail ? 1 : 0);
