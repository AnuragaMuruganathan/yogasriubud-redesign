"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import Img, { preload } from "./Img";
import { Arrow, Check } from "./Icons";
import { ROOMS } from "@/lib/site";
import useInView from "./useInView";

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

function Swap({ slug, alt, sizes }: { slug: string; alt: string; sizes: string }) {
  return (
    <AnimatePresence initial={false}>
      <m.div
        key={slug}
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.04, zIndex: 2 }}
        animate={{ opacity: 1, scale: 1, zIndex: 2, transition: { opacity: { duration: 0.9 }, scale: { duration: 5, ease: "linear" } } }}
        exit={{ opacity: 1, zIndex: 1, transition: { duration: 1 } }}
      >
        <Img slug={slug} alt={alt} sizes={sizes} />
      </m.div>
    </AnimatePresence>
  );
}

export default function Rooms() {
  const [r, setR] = useState(0);
  const [shot, setShot] = useState(0);
  const reduce = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref);
  const [paused, setPaused] = useState(false);
  const room = ROOMS[r];
  const cycle = useMemo(() => room.images.slice(0, 3), [room]);

  // The main photo walks through the room's photos on its own (no counters, no controls)
  useEffect(() => {
    if (!visible || paused) return;
    preload(cycle.slice(1), "(min-width: 1024px) 66vw, 100vw");
    if (reduce) return;
    const t = setInterval(() => !document.hidden && setShot((s) => (s + 1) % cycle.length), 4200);
    return () => clearInterval(t);
  }, [reduce, visible, cycle, paused]);

  const pick = (n: number) => {
    setR(n);
    setShot(0);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    const n = (r + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : ROOMS.length - 1)) % ROOMS.length;
    pick(n);
    tabs.current[n]?.focus();
  };

  return (
    <section ref={ref} tabIndex={-1} id="rooms" className="frame" aria-labelledby="rooms-title">
      <div className="bento rooms-grid">
        <div className="tile tile--ink tile--pad lotus rooms-list flex flex-col justify-between gap-[clamp(5px,2.2vh,24px)]" data-reveal>
          <div className="flex flex-col gap-[clamp(5px,2.2vh,24px)]">
            <h2 id="rooms-title" className="t-h2">Rooms &amp; villa</h2>
            <div role="tablist" aria-label="Choose a room" aria-orientation="vertical" className="flex flex-col gap-[var(--seam)]" onKeyDown={onKey}>
              {ROOMS.map((x, n) => (
                <button
                  key={x.id}
                  ref={(el) => {
                    tabs.current[n] = el;
                  }}
                  role="tab"
                  id={`tab-${x.id}`}
                  aria-selected={n === r}
                  aria-controls="room-panel"
                  tabIndex={n === r ? 0 : -1}
                  onClick={() => pick(n)}
                  className={`relative flex min-h-[clamp(48px,8.6vh,84px)] items-center justify-between gap-[var(--seam)] rounded-[10px] px-4 py-2 text-left transition-colors ${n === r ? "text-ink" : "bg-white/[0.06] text-ivory hover:bg-white/[0.12]"}`}
                >
                  {n === r && (
                    <m.span layoutId="room-pill" className="absolute inset-0 -z-10 rounded-[10px] bg-ivory" transition={{ type: "spring", stiffness: 400, damping: 36 }} />
                  )}
                  <span className="flex flex-col">
                    <span className="text-[clamp(15px,0.3vw+1vh,17px)] font-medium">{x.name}</span>
                    <span className={`t-small ${n === r ? "text-muted" : "text-white/65"}`}>{x.size}, {x.view.toLowerCase()}</span>
                  </span>
                  <span className={`t-small shrink-0 font-medium tabular-nums ${n === r ? "text-ink" : "text-white/80"}`}>{x.price}</span>
                </button>
              ))}
            </div>
          </div>

          <div id="room-panel" role="tabpanel" aria-labelledby={`tab-${room.id}`}>
            <AnimatePresence mode="wait">
              <m.div key={room.id} {...fade} className="flex flex-col gap-[clamp(12px,2vh,22px)]">
                <div className="hidden grid-cols-3 gap-[var(--seam)] [@media(min-width:1024px)_and_(min-height:860px)]:grid">
                  {cycle.map((s, n) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setShot(n)}
                      aria-label={`Show this photo of the ${room.name}`}
                      aria-pressed={shot % cycle.length === n}
                      className={`relative h-[clamp(64px,8vh,92px)] overflow-hidden rounded-[8px] transition-opacity duration-300 ${shot % cycle.length === n ? "opacity-100 ring-2 ring-ivory" : "opacity-55 hover:opacity-90"}`}
                    >
                      <Img slug={s} alt="" sizes="120px" />
                    </button>
                  ))}
                </div>
                <p className="t-body on-dark-muted">{room.text}</p>
                <dl className="grid grid-cols-3 gap-[var(--seam)] border-y border-white/12 py-[clamp(10px,1.6vh,16px)]">
                  {[
                    ["Size", room.size],
                    ["Bed", room.bed],
                    ["View", room.view],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="t-small text-white/65">{k}</dt>
                      <dd className="t-body font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="grid grid-cols-2 gap-[var(--seam)]">
                  {room.inRoom.map((f) => (
                    <li key={f} className="t-small flex items-center gap-2 text-white/85">
                      <Check className="shrink-0 text-[#9cc3c0]" /> {f}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-[var(--seam)]">
                  <p>
                    <span className="text-[clamp(20px,0.5vw+1.6vh,28px)] font-medium tabular-nums tracking-tight">{room.price}</span>
                    <span className="t-small on-dark-muted"> / night</span>
                  </p>
                  <a href={room.book} target="_blank" rel="noopener" className="btn btn-light">
                    Book this room <Arrow className="arr" />
                  </a>
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="tile rooms-main bg-ink" data-reveal onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <Swap slug={cycle[shot % cycle.length]} alt={room.name} sizes="(min-width: 1024px) 66vw, 100vw" />
        </div>
        <div className="tile rooms-side bg-[var(--sand)]" data-reveal>
          <Swap slug={room.images[3]} alt={`${room.name}, another view`} sizes="(min-width: 1024px) 34vw, 50vw" />
        </div>
        <div className="tile rooms-side2 bg-[var(--sand)]" data-reveal>
          <Swap slug={room.images[4]} alt={`${room.name}, detail`} sizes="(min-width: 1024px) 34vw, 50vw" />
        </div>
      </div>
    </section>
  );
}
