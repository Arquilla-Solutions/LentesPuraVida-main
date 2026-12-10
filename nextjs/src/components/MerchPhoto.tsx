// A merch tile image (src/data/merch.ts): the lifestyle photo when `personPhoto` is set (AVIF + WebP srcset,
// cropped by CSS object-fit), else the frame-only catalog shot.
import { PEOPLE, type MerchImage } from "@/data/merch";
import { mainShot, pick } from "@/lib/catalog";
import { FramePhoto } from "./FramePhoto";

export function MerchPhoto({ img, sizes, eager, priority, alt }: { img: MerchImage; sizes: string; eager?: boolean; priority?: boolean; alt?: string }) {
  const text = alt ?? img.alt;
  if (img.personPhoto) {
    const p = PEOPLE[img.personPhoto];
    const set = (ext: string) => p.widths.map((w) => `/people/${img.personPhoto}-${w}.${ext} ${w}w`).join(", ");
    return (
      <picture className="merch-person">
        <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
        <img src={`/people/${img.personPhoto}-${p.widths[1] ?? p.widths[0]}.webp`} srcSet={set("webp")} sizes={sizes} alt={text}
          width={p.w} height={p.h} loading={eager ? "eager" : "lazy"} decoding={priority ? "sync" : "async"}
          style={img.focus ? { objectPosition: img.focus } : undefined}
          {...(priority ? { fetchPriority: "high" as const } : {})} />
      </picture>
    );
  }
  const { color } = pick(img.frame, img.color);
  return <FramePhoto className="merch-frame" shot={mainShot(color)} alt={text} sizes={sizes} eager={eager} priority={priority} />;
}
