"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { preload as preloadResource } from "react-dom";
import manifest from "@/lib/images.json";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import Img, { preload } from "./Img";
import { Arrow } from "./Icons";
import { LINKS } from "@/lib/site";
import useInView from "./useInView";
import { Petals, PondRings, PoolRipples, type Spot } from "./Ambient";
import WaterGL, { type WaterSlide } from "./WaterGL";

const SIZES = "(min-width: 1024px) 140vh, 100vw";

const SLIDES: { slug: string; alt: string; water: Spot[] }[] = [
  { slug: "villa-joglo-pool", alt: "Courtyard pool framed by the two-storey rooms", water: [[55, 80, 0], [33, 90, -2.6], [74, 89, -4.9]] },
  { slug: "g-villa-pool-dining", alt: "Pool villa terrace with a dining table beside the pool", water: [[24, 80, -0.4], [12, 88, -3.4]] },
  // pool covered by the flower carpet: no ripples
  { slug: "flower-pool", alt: "Flower carpet laid out in the villa pool", water: [] },
];

// WebGL water: pool outlines (photo coordinates, clockwise) and raindrop spots per slide
const WATER: WaterSlide[] = [
  { slug: "villa-joglo-pool", pool: [[0.35, 0.635], [0.875, 0.625], [0.905, 1], [0.03, 1], [0.03, 0.84]], drops: [[0.55, 0.8], [0.33, 0.9], [0.74, 0.89], [0.62, 0.72]], shimmer: 1 },
  { slug: "g-villa-pool-dining", pool: [[0.04, 0.665], [0.5, 0.665], [0.42, 0.78], [0.18, 0.95], [0.04, 0.98]], drops: [[0.24, 0.8], [0.12, 0.88], [0.32, 0.72]], shimmer: 1 },
  // flower carpet: the water only sways, so the flowers seem to float
  { slug: "flower-pool", pool: [[0.16, 0.69], [0.83, 0.69], [0.97, 0.99], [0.02, 0.99], [0.02, 0.99]], drops: [], shimmer: 0.6 },
];

type Tap = { id: number; x: number; y: number };

export default function Hero() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, "0px");
  const [paused, setPaused] = useState(false);
  const [taps, setTaps] = useState<Tap[]>([]);
  const tapId = useRef(0);
  const glTap = useRef<((fx: number, fy: number) => void) | null>(null);
  // Tap / click the photo: a ripple spreads from that point
  const ripple = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const tap = { id: ++tapId.current, x: e.clientX - r.left, y: e.clientY - r.top };
    glTap.current?.(tap.x / r.width, tap.y / r.height);
    setTaps((t) => [...t.slice(-4), tap]);
  };
  // LCP: let the browser start the first hero photo with the HTML, at the right size
  const first = (manifest as Record<string, { variants: { w: number; src: string }[] }>)[SLIDES[0].slug].variants;
  preloadResource(first.at(-1)!.src, { as: "image", fetchPriority: "high", imageSrcSet: first.map((v) => `${v.src} ${v.w}w`).join(", "), imageSizes: SIZES });

  useEffect(() => {
    if (reduce || !visible || paused) return;
    const p = setTimeout(() => preload(SLIDES.slice(1).map((s) => s.slug), SIZES), 1200);
    const t = setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % SLIDES.length);
    }, 5500);
    return () => {
      clearTimeout(p);
      clearInterval(t);
    };
  }, [reduce, visible, paused]);

  return (
    <section ref={ref} tabIndex={-1} id="home" className="frame" aria-label="Welcome">
      <div className="bento hero-grid">
        {/* Slideshow: crossfade + slow zoom, no controls, no counters */}
        <div className="tile hero-slides bg-ink" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onPointerDown={ripple}>
          <AnimatePresence initial={false}>
            <m.div
              key={SLIDES[i].slug}
              className="rp-host absolute inset-0"
              initial={{ opacity: 0, scale: 1.06, zIndex: 2 }}
              animate={{ opacity: 1, scale: 1, zIndex: 2, transition: { opacity: { duration: 1.2, ease: "easeOut" }, scale: { duration: 7, ease: "linear" } } }}
              exit={{ opacity: 1, zIndex: 1, transition: { duration: 1.3 } }}
            >
              <Img slug={SLIDES[i].slug} alt={SLIDES[i].alt} priority={i === 0} sizes={SIZES} />
              {SLIDES[i].water.length > 0 && <PoolRipples spots={SLIDES[i].water} />}
            </m.div>
          </AnimatePresence>
          {!reduce && <WaterGL slides={WATER} index={i} sizes={SIZES} tapRef={glTap} />}
          <div className="tap-layer" aria-hidden="true">
            {taps.map((t) => (
              <span
                key={t.id}
                className="tap-rp"
                style={{ left: t.x, top: t.y }}
                onAnimationEnd={(e) => e.target === e.currentTarget.lastChild && setTaps((all) => all.filter((a) => a.id !== t.id))}
              >
                <i />
                <i />
              </span>
            ))}
          </div>
        </div>

        <div className="tile tile--ink tile--pad lotus hero-title flex flex-col justify-between gap-6">
          <Petals />
          <PondRings />
          <h1 className="t-hero" translate="no">
            <span className="rise block" style={{ animationDelay: "80ms" }}>Yoga Sri</span>
            <span className="rise block" style={{ animationDelay: "200ms" }}>Villa &amp; Spa</span>
          </h1>
          <div className="rise flex flex-col gap-5" style={{ animationDelay: "360ms" }}>
            <p className="t-lead on-dark-muted max-w-[34ch]">
              A boutique wellness hotel in Ubud with calm rooms, Balinese spa treatments and morning yoga.
            </p>
            <div className="flex flex-wrap gap-[var(--seam)]">
              <a href={LINKS.book} target="_blank" rel="noopener" className="btn btn-light">
                Book your stay <Arrow className="arr" />
              </a>
              <a href="#rooms" className="btn btn-line">
                View rooms
              </a>
            </div>
          </div>
        </div>

        <div className="tile hero-petal grid place-items-center bg-[var(--sand)] p-[clamp(10px,1.2vw,18px)]">
          <div className="petal lamp-sway relative h-full w-full max-w-[260px]">
            <Img slug="rattan-lamps" alt="Rattan lamps hanging over the villa pool" sizes="(min-width: 1024px) 78vh, 60vw" />
          </div>
        </div>

        <a href="#rooms" className="tile tile--sage tile--pad tile-link hero-price flex flex-col justify-between gap-4">
          <p className="t-body text-white">Deluxe rooms &amp; private pool villa</p>
          <div>
            <p className="t-h2 tabular-nums">From Rp620,000</p>
            <p className="t-body mt-1 text-white">per night</p>
          </div>
          <span className="link-arrow">
            See the rooms <Arrow className="arr" />
          </span>
        </a>
      </div>
    </section>
  );
}
