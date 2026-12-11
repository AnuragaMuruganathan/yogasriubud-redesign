/* eslint-disable @next/next/no-img-element */
// Responsive image using the pre-built WebP variants (images.unoptimized is on,
// so next/image would not emit a srcset). Gives srcset + sizes, intrinsic
// width/height (no layout shift), lazy loading below the fold.
import manifest from "@/lib/images.json";

type Manifest = Record<string, { w: number; h: number; variants: { w: number; src: string }[] }>;
const M = manifest as Manifest;

export function imgSrc(slug: string, max = 1280) {
  const v = M[slug].variants;
  return (v.filter((x) => x.w <= max).at(-1) ?? v[0]).src;
}

/** Warm the browser cache for images that will be swapped in by a slideshow. */
export function preload(slugs: string[], sizes: string) {
  if (typeof window === "undefined") return;
  for (const s of slugs) {
    const m = M[s];
    if (!m) continue;
    const i = new Image();
    i.decoding = "async";
    i.sizes = sizes;
    i.srcset = m.variants.map((v) => `${v.src} ${v.w}w`).join(", ");
    i.src = imgSrc(s);
  }
}

/** Load an image with the same srcset/sizes as <Img>, so the browser reuses the cached file. */
export function loadImage(slug: string, sizes: string): Promise<HTMLImageElement> {
  const m = M[slug];
  const i = new Image();
  i.decoding = "async";
  i.sizes = sizes;
  i.srcset = m.variants.map((v) => `${v.src} ${v.w}w`).join(", ");
  i.src = imgSrc(slug);
  return i.decode().then(() => i);
}

export default function Img({
  slug,
  alt,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  className = "",
  style,
}: {
  slug: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const m = M[slug];
  if (!m) throw new Error(`Unknown image ${slug}`);
  return (
    <img
      src={imgSrc(slug)}
      srcSet={m.variants.map((v) => `${v.src} ${v.w}w`).join(", ")}
      sizes={sizes}
      width={m.w}
      height={m.h}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      draggable={false}
      className={`img-cover ${className}`}
      style={style}
    />
  );
}
