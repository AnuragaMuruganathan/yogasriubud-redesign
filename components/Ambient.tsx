import type { CSSProperties } from "react";

/**
 * Ambient motion, CSS only (runs on the compositor, adds no JS work).
 * Everything here is decorative: aria-hidden, pointer-events none,
 * clipped by its tile, paused off screen and removed for reduced motion.
 */

// Fixed values (no randomness) so server and client render the same markup.
const PETALS = [
  { x: "8%", s: 24, d: 19, dl: -2, r: 160, sway: "26px" },
  { x: "24%", s: 16, d: 23, dl: -11, r: -120, sway: "-20px" },
  { x: "41%", s: 30, d: 27, dl: -6, r: 200, sway: "30px" },
  { x: "58%", s: 19, d: 21, dl: -16, r: -180, sway: "-24px" },
  { x: "72%", s: 27, d: 25, dl: -1, r: 140, sway: "22px" },
  { x: "88%", s: 15, d: 18, dl: -9, r: -150, sway: "-18px" },
];

export function Petals() {
  return (
    <div className="amb-layer" aria-hidden="true">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="amb amb-petal"
          style={
            {
              left: p.x,
              width: p.s,
              "--d": `${p.d}s`,
              "--dl": `${p.dl}s`,
              "--r": `${p.r}deg`,
              "--sway": p.sway,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function Marquee({ items }: { items: string[] }) {
  // Two identical runs; the track slides by exactly one run (-50%) and loops seamlessly.
  return (
    <div className="marquee" aria-hidden="true">
      <div className="amb marquee-track">
        {[0, 1].map((run) => (
          <ul key={run} className="marquee-run">
            {items.map((t) => (
              <li key={t}>
                {t}
                <span className="marquee-dot" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/**
 * Pond ripples on the water of a 3:2 photo. Spots are [x%, y%, delay s] in the
 * photo's own coordinates; .rp-box mirrors object-fit: cover, so they stay on
 * the water at any tile shape. Parent must be an .rp-host (size container).
 */
export type Spot = [number, number, number];

export function PoolRipples({ spots }: { spots: Spot[] }) {
  return (
    <div className="rp-box" aria-hidden="true">
      {spots.map(([x, y, dl], i) => (
        <span key={i} className="rp" style={{ left: `${x}%`, top: `${y}%`, "--dl": `${dl}s` } as CSSProperties}>
          <i className="amb" style={{ "--k": 0 } as CSSProperties} />
          <i className="amb" style={{ "--k": 1 } as CSSProperties} />
          <i className="amb" style={{ "--k": 2 } as CSSProperties} />
        </span>
      ))}
    </div>
  );
}

/** Rings spreading from the lotus watermark of an ink tile, like a lotus on a pond. */
export function PondRings() {
  return (
    <span className="pond" aria-hidden="true">
      {[0, 1, 2, 3].map((k) => (
        <i key={k} className="amb" style={{ "--k": k } as CSSProperties} />
      ))}
    </span>
  );
}
