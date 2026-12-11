"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PondRings } from "./Ambient";
import { createPortal } from "react-dom";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import Img, { preload } from "./Img";
import { Chevron, Close } from "./Icons";
import { GALLERY } from "@/lib/site";
import useInView from "./useInView";

// Tile layout: each tile shows one photo; the "cycle" tiles quietly swap to a second photo.
const TILES: { cls: string; a: number; b?: number; sizes: string }[] = [
  { cls: "g1", a: 0, b: 9, sizes: "(min-width: 1024px) 95vh, 100vw" },
  { cls: "g2", a: 1, sizes: "(min-width: 1024px) 48vh, 50vw" },
  { cls: "g3", a: 2, b: 11, sizes: "(min-width: 1024px) 36vw, 100vw" },
  { cls: "g4", a: 3, b: 10, sizes: "(min-width: 1024px) 45vh, 50vw" },
  { cls: "g6", a: 4, sizes: "(min-width: 1024px) 48vh, 50vw" },
  { cls: "g7", a: 5, sizes: "(min-width: 1024px) 48vh, 50vw" },
  { cls: "g8", a: 6, b: 12, sizes: "(min-width: 1024px) 36vw, 100vw" },
  { cls: "g9", a: 7, sizes: "(min-width: 1024px) 48vh, 50vw" },
  { cls: "g10", a: 8, sizes: "(min-width: 1024px) 36vw, 100vw" },
];

function CycleTile({ t, step, onOpen }: { t: (typeof TILES)[number]; step: number; onOpen: (i: number) => void }) {
  const idx = t.b !== undefined && step % 2 === 1 ? t.b : t.a;
  const g = GALLERY[idx];
  return (
    <button type="button" onClick={() => onOpen(idx)} className={`tile tile-link ${t.cls} cursor-zoom-in`} aria-label={`Open photo: ${g.alt}`} data-reveal>
      <AnimatePresence initial={false}>
        <m.span
          key={g.slug}
          className="absolute inset-0 block"
          initial={{ opacity: 0, zIndex: 2 }}
          animate={{ opacity: 1, zIndex: 2, transition: { duration: 1.1 } }}
          exit={{ opacity: 1, zIndex: 1, transition: { duration: 1.2 } }}
        >
          <Img slug={g.slug} alt="" sizes={t.sizes} />
        </m.span>
      </AnimatePresence>
    </button>
  );
}

export default function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const [steps, setSteps] = useState([0, 0, 0, 0]);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref);
  const [paused, setPaused] = useState(false);
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Swap one cycling tile at a time, round-robin, so the wall feels alive but calm
  useEffect(() => {
    if (reduce || !visible || paused || open !== null) return;
    TILES.forEach((t) => t.b !== undefined && preload([GALLERY[t.b].slug], t.sizes));
    let k = 0;
    const t = setInterval(() => {
      if (document.hidden) return;
      setSteps((s) => s.map((v, n) => (n === k % 4 ? v + 1 : v)));
      k++;
    }, 2600);
    return () => clearInterval(t);
  }, [reduce, visible, paused, open]);

  const cycleIdx = (cls: string) => ["g1", "g3", "g4", "g8"].indexOf(cls);
  const step = (cls: string) => (cycleIdx(cls) >= 0 ? steps[cycleIdx(cls)] : 0);

  const move = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + GALLERY.length) % GALLERY.length)), []);

  const isOpen = open !== null;
  const openAt = (i: number) => {
    opener.current = document.activeElement as HTMLElement;
    setOpen(i);
  };

  // Modal behaviour: scroll lock, keyboard (Esc / arrows), focus trap, focus returned on close
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      else if (e.key === "ArrowRight") move(1);
      else if (e.key === "ArrowLeft") move(-1);
      else if (e.key === "Tab" && dialog.current) {
        const f = [...dialog.current.querySelectorAll<HTMLElement>("button")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? f.length - 1 : 1) + f.length) % f.length]?.focus();
      }
    };
    const root = document.documentElement;
    root.style.overflow = "hidden";
    document.getElementById("main")?.setAttribute("inert", "");
    document.querySelector("header")?.setAttribute("inert", "");
    document.addEventListener("keydown", onKey);
    const back = opener.current;
    return () => {
      root.style.overflow = "";
      document.getElementById("main")?.removeAttribute("inert");
      document.querySelector("header")?.removeAttribute("inert");
      document.removeEventListener("keydown", onKey);
      back?.focus({ preventScroll: true });
    };
  }, [isOpen, move]);

  return (
    <section ref={ref} tabIndex={-1} id="gallery" className="frame" aria-labelledby="gallery-title">
      <div className="bento gallery-grid" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
        {TILES.slice(0, 4).map((t) => (
          <CycleTile key={t.cls} t={t} step={step(t.cls)} onOpen={openAt} />
        ))}
        <div className="tile tile--sage tile--pad lotus g5 flex flex-col justify-between gap-4" data-reveal>
          <PondRings />
          <h2 id="gallery-title" className="t-hero">Gallery</h2>
          <p className="t-body max-w-[28ch] text-white">Rooms, pool villa and gardens. Tap any photo to see it larger.</p>
        </div>
        {TILES.slice(4).map((t) => (
          <CycleTile key={t.cls} t={t} step={step(t.cls)} onOpen={openAt} />
        ))}
      </div>

      {mounted && createPortal(
      <AnimatePresence>
        {open !== null && (
          <m.div
            key="lightbox"
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            className="fixed inset-0 z-[60] flex items-center justify-center overscroll-contain bg-[rgb(20_34_40/0.94)] p-[var(--seam)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <m.div
                key={GALLERY[open].slug}
                className="relative h-full max-h-[86svh] w-full max-w-[1200px]"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) move(1);
                  else if (info.offset.x > 60) move(-1);
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <Img slug={GALLERY[open].slug} alt={GALLERY[open].alt} sizes="100vw" className="!object-contain" priority />
              </m.div>
            </AnimatePresence>
            <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); move(-1); }} className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-ivory text-ink transition-transform hover:scale-105">
              <Chevron dir="left" />
            </button>
            <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); move(1); }} className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-ivory text-ink transition-transform hover:scale-105">
              <Chevron />
            </button>
            <button type="button" aria-label="Close photo viewer" autoFocus onClick={() => setOpen(null)} className="absolute right-3 top-3 grid h-12 w-12 place-items-center rounded-full bg-ivory text-ink transition-transform hover:scale-105">
              <Close />
            </button>
          </m.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </section>
  );
}
