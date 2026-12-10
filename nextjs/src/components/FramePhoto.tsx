// A frame photo from public/frames: AVIF (320 + 640 wide) with a WebP fallback, real width/height (no layout shift).
import type { Shot } from "@/lib/catalog";

export function FramePhoto({ shot, alt, sizes, eager, priority, className }: { shot: Shot; alt: string; sizes: string; eager?: boolean; priority?: boolean; className?: string }) {
  const avifSet = shot.avifSm ? `${shot.avifSm} 320w, ${shot.avif} ${shot.w}w` : `${shot.avif} ${shot.w}w`;
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={avifSet} sizes={sizes} />
      <img
        src={shot.webp ?? shot.avif}
        alt={alt}
        width={shot.w}
        height={shot.h}
        loading={eager ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        {...(priority ? { fetchPriority: "high" as const } : {})}
      />
    </picture>
  );
}
