// Lifestyle photos for the home banners and promo tiles (people wearing glasses). Real stock photos under the
// Pexels License (free for commercial use; sources and photographers in BUILD_NOTES.md). Downloads each
// original once, crops it to its slot (sharp "attention" focus) and writes AVIF + WebP at the srcset widths
// into public/people/. Run: node scripts/build-people.mjs   (needs network; the outputs are committed)
import sharp from "sharp";
import { mkdir, writeFile, readFile, access } from "node:fs/promises";

const OUT = new URL("../public/people/", import.meta.url);
const CACHE = "/tmp/lpv-people-src";
// name, Pexels id, crop aspect (w/h), widths, optional focus (sharp position)
export const PEOPLE = [
  { name: "mujer-rizos", id: 3762804, aspect: 4 / 3, widths: [480, 800, 1200], pos: "attention" },
  { name: "hombre-barba", id: 38536479, aspect: 4 / 3, widths: [480, 800, 1200], pos: "centre" },
  { name: "senor-sonrie", id: 6667746, aspect: 4 / 3, widths: [480, 800, 1200], pos: "attention" },
  { name: "mujer-lentes", id: 19652516, aspect: 1, widths: [400, 700], pos: "top" },
  { name: "joven-sonrie", id: 2829793, aspect: 1, widths: [400, 700], pos: "attention" },
];

await mkdir(OUT, { recursive: true });
await mkdir(CACHE, { recursive: true });
for (const p of PEOPLE) {
  const src = `${CACHE}/${p.id}.jpg`;
  try { await access(src); } catch {
    const r = await fetch(`https://images.pexels.com/photos/${p.id}/pexels-photo-${p.id}.jpeg?auto=compress&cs=tinysrgb&w=2000`);
    if (!r.ok) throw new Error(`download ${p.id}: ${r.status}`);
    await writeFile(src, Buffer.from(await r.arrayBuffer()));
  }
  const buf = await readFile(src);
  for (const w of p.widths) {
    const h = Math.round(w / p.aspect);
    const base = sharp(buf).resize(w, h, { fit: "cover", position: p.pos });
    await base.clone().avif({ quality: 50, effort: 6 }).toFile(new URL(`${p.name}-${w}.avif`, OUT).pathname);
    await base.clone().webp({ quality: 72 }).toFile(new URL(`${p.name}-${w}.webp`, OUT).pathname);
  }
  console.log(p.name, p.widths.join(","));
}
