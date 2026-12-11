"use client";

import { useEffect, useRef, type RefObject } from "react";
import { loadImage } from "./Img";

/**
 * Hero water: a WebGL layer that redraws the slideshow photo with real water
 * distortion on the pool only (gentle shimmer + raindrop ripples), and a ripple
 * through the photo where the visitor taps. Mirrors the slideshow's crossfade
 * and slow zoom, so it can sit exactly on top of the <img>.
 *
 * Progressive: starts after the page has loaded and gone idle; if WebGL is
 * missing or the context is lost, the plain slideshow (with CSS ripples) stays.
 */

type Pt = [number, number];
export type WaterSlide = {
  slug: string;
  /** Pool outline in photo coordinates (0..1, y down), 5 points clockwise */
  pool: [Pt, Pt, Pt, Pt, Pt];
  /** Where raindrops land, photo coordinates */
  drops: Pt[];
  /** Shimmer strength, 0..1 */
  shimmer: number;
};

const AR = 1.5; // all hero photos are 3:2
const ZOOM_FROM = 1.06; // must match the slideshow's framer-motion zoom
const ZOOM_SECONDS = 7;
const FADE_SECONDS = 1.2;
const MAX_DROPS = 8;
const DROP_LIFE = 3.5;

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main() {
  vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform vec2 uFracA;
uniform vec2 uFracB;
uniform float uMix;
uniform float uTime;
uniform vec2 uPolyA[5];
uniform vec2 uPolyB[5];
uniform float uShimA;
uniform float uShimB;
uniform vec4 uDrops[${MAX_DROPS}];
const float AR = ${AR.toFixed(2)};
const float FLAT = 0.34;

float edge(vec2 p, vec2 a, vec2 b) {
  vec2 e = b - a;
  float l = length(e);
  if (l < 1e-4) return 1.0;
  return smoothstep(-0.012, 0.012, (e.x * (p.y - a.y) - e.y * (p.x - a.x)) / l);
}
float pool(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d, vec2 e) {
  return edge(p, a, b) * edge(p, b, c) * edge(p, c, d) * edge(p, d, e) * edge(p, e, a);
}
vec2 shimmer(vec2 p, float t) {
  return vec2(
    sin(p.y * 120.0 - t * 1.7 + sin(p.x * 18.0 + t * 0.6) * 2.0),
    0.7 * sin(p.x * 70.0 + p.y * 40.0 + t * 1.2)
  ) * 0.0015;
}

void main() {
  vec2 pa = 0.5 + (vUv - 0.5) * uFracA;
  vec2 pb = 0.5 + (vUv - 0.5) * uFracB;
  float ma = pool(pa, uPolyA[0], uPolyA[1], uPolyA[2], uPolyA[3], uPolyA[4]);
  float mb = pool(pb, uPolyB[0], uPolyB[1], uPolyB[2], uPolyB[3], uPolyB[4]);
  float near = clamp((pb.y - 0.6) / 0.4, 0.0, 1.0);
  vec2 offA = shimmer(pa, uTime) * ma * uShimA;
  vec2 offB = shimmer(pb, uTime) * mb * uShimB * (0.6 + near);
  float light = 0.0;

  for (int i = 0; i < ${MAX_DROPS}; i++) {
    vec4 d = uDrops[i];
    float dt = uTime - d.z;
    if (dt < 0.0 || dt > ${DROP_LIFE.toFixed(1)}) continue;
    vec2 v = (pb - d.xy) * vec2(AR, 1.0);
    v.y /= FLAT;
    float r = length(v);
    float x = r - (0.02 + dt * 0.075);
    float fade = 1.0 - dt / ${DROP_LIFE.toFixed(1)};
    float w = sin(x * 220.0) * exp(-x * x * 900.0) * fade * fade;
    float m = d.w > 0.5 ? mb : 1.0;
    vec2 dir = r > 1e-4 ? v / r : vec2(0.0);
    dir.y *= FLAT;
    dir.x /= AR;
    offB += dir * w * 0.006 * m;
    light += max(w, 0.0) * 0.09 * m;
  }

  vec3 a = texture2D(uTexA, pa + offA).rgb;
  vec3 b = texture2D(uTexB, pb + offB).rgb + light;
  gl_FragColor = vec4(mix(a, b, uMix), 1.0);
}`;

/** Visible part of a 3:2 photo under object-fit: cover, divided by the zoom. */
function coverFrac(w: number, h: number, zoom: number): [number, number] {
  const a = w / h;
  return a > AR ? [1 / zoom, AR / a / zoom] : [a / AR / zoom, 1 / zoom];
}

export default function WaterGL({
  slides,
  index,
  sizes,
  tapRef,
}: {
  slides: WaterSlide[];
  index: number;
  sizes: string;
  tapRef: RefObject<((fx: number, fy: number) => void) | null>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const indexRef = useRef(index);
  const onIndex = useRef<((i: number) => void) | null>(null);

  useEffect(() => {
    indexRef.current = index;
    onIndex.current?.(index);
  }, [index]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const host = el.parentElement!;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    let disposed = false;
    let raf = 0;
    let running = false;
    let visible = true;
    let stop = () => {};

    const start = () => {
      if (disposed) return;
      const gl = el.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
      if (!gl) return;
      // Software rendering (no real GPU) would stutter: keep the CSS ripples instead
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return;
      }

      const sh = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const u = (n: string) => gl.getUniformLocation(prog, n);
      const U = {
        texA: u("uTexA"), texB: u("uTexB"), fracA: u("uFracA"), fracB: u("uFracB"), mix: u("uMix"), time: u("uTime"),
        polyA: u("uPolyA"), polyB: u("uPolyB"), shimA: u("uShimA"), shimB: u("uShimB"), drops: u("uDrops"),
      };
      gl.uniform1i(U.texA, 0);
      gl.uniform1i(U.texB, 1);

      // Textures, one per slide, filled as the photos decode
      const tex: (WebGLTexture | null)[] = slides.map(() => null);
      slides.forEach((s, i) =>
        loadImage(s.slug, sizes)
          .then((img) => {
            if (disposed) return;
            const t = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, t);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
            tex[i] = t;
          })
          .catch(() => {}),
      );

      const t0 = performance.now();
      const now = () => (performance.now() - t0) / 1000;
      // The first slide starts without zoom (slideshow renders it with initial={false})
      let cur = { i: indexRef.current, at: -1e3 };
      let prev = cur;
      onIndex.current = (i) => {
        if (i === cur.i) return;
        prev = cur;
        cur = { i, at: now() };
        dropsAt = 0;
        drops.fill(-100);
        nextDrop = now() + 0.8;
      };

      // Ring buffer of drops: x, y, start time, masked-to-pool flag
      const drops = new Float32Array(MAX_DROPS * 4).fill(-100);
      let dropsAt = 0;
      const addDrop = (x: number, y: number, masked: boolean) => {
        drops.set([x, y, now(), masked ? 1 : 0], (dropsAt++ % MAX_DROPS) * 4);
      };
      let nextDrop = 1;
      let fracB: [number, number] = [1, 1];

      tapRef.current = (fx, fy) => {
        addDrop(0.5 + (fx - 0.5) * fracB[0], 0.5 + (fy - 0.5) * fracB[1], false);
      };

      const size = () => {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        el.width = Math.round(el.clientWidth * dpr);
        el.height = Math.round(el.clientHeight * dpr);
        gl.viewport(0, 0, el.width, el.height);
      };
      size();
      const ro = new ResizeObserver(size);
      ro.observe(el);

      const zoomAt = (at: number, t: number) => ZOOM_FROM - (ZOOM_FROM - 1) * Math.min(Math.max((t - at) / ZOOM_SECONDS, 0), 1);
      const flat = (s: WaterSlide) => s.pool.flat();

      const frame = () => {
        raf = 0;
        if (!running) return;
        const t = now();
        const tb = tex[cur.i];
        const ta = tex[prev.i] ?? tb;
        if (!tb || !ta) {
          host.removeAttribute("data-gl");
          raf = requestAnimationFrame(frame);
          return;
        }
        const w = el.clientWidth;
        const h = el.clientHeight;
        fracB = coverFrac(w, h, zoomAt(cur.at, t));
        const fracA = coverFrac(w, h, zoomAt(prev.at, t));
        const fade = Math.min(Math.max((t - cur.at) / FADE_SECONDS, 0), 1);

        const sb = slides[cur.i];
        if (t >= nextDrop && sb.drops.length) {
          const [x, y] = sb.drops[Math.floor(Math.random() * sb.drops.length)];
          addDrop(x + (Math.random() - 0.5) * 0.05, y + (Math.random() - 0.5) * 0.03, true);
          nextDrop = t + 1.4 + Math.random() * 1.8;
        }

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, ta);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, tb);
        gl.uniform2f(U.fracA, fracA[0], fracA[1]);
        gl.uniform2f(U.fracB, fracB[0], fracB[1]);
        gl.uniform1f(U.mix, prev === cur ? 1 : 1 - (1 - fade) * (1 - fade));
        gl.uniform1f(U.time, t);
        gl.uniform2fv(U.polyA, flat(slides[prev.i]));
        gl.uniform2fv(U.polyB, flat(sb));
        gl.uniform1f(U.shimA, slides[prev.i].shimmer);
        gl.uniform1f(U.shimB, sb.shimmer);
        gl.uniform4fv(U.drops, drops);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        host.setAttribute("data-gl", "");
        raf = requestAnimationFrame(frame);
      };

      const sync = () => {
        const should = visible && !document.hidden;
        if (should && !running) {
          running = true;
          raf = requestAnimationFrame(frame);
        } else if (!should && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        sync();
      });
      io.observe(el);
      document.addEventListener("visibilitychange", sync);
      const lost = (e: Event) => {
        e.preventDefault();
        running = false;
        cancelAnimationFrame(raf);
        host.removeAttribute("data-gl");
      };
      el.addEventListener("webglcontextlost", lost);
      sync();

      stop = () => {
        running = false;
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", sync);
        el.removeEventListener("webglcontextlost", lost);
        host.removeAttribute("data-gl");
        tapRef.current = null;
        onIndex.current = null;
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    };

    // Never compete with first paint: wait for load, then idle
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 600));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });

    return () => {
      disposed = true;
      window.removeEventListener("load", idle);
      stop();
    };
  }, [slides, sizes, tapRef]);

  return <canvas ref={canvas} className="water-gl" aria-hidden="true" />;
}
